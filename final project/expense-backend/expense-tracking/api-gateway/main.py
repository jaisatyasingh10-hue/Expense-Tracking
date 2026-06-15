import base64
import json
import os
from typing import Any
from contextlib import asynccontextmanager

import httpx
import anyio
from fastapi import FastAPI, Header, Request, Response, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware

SPRING_URL = os.getenv("SPRING_URL", "http://127.0.0.1:8081")
MONGO_SERVICE_URL = os.getenv("MONGO_SERVICE_URL", "http://127.0.0.1:8082")

def write_log_sync(log_data: str):
    try:
        with open("d:\\final project_expensetracking\\final project_expensetracking\\final project\\gateway.log", "a", encoding="utf-8") as f:
            f.write(log_data)
    except Exception:
        pass

async def log_request_async(request: Request, url: str, headers: dict):
    try:
        token_val = headers.get('authorization', 'NONE')
        auth_snippet = f"Auth Token: {token_val[:30]}...{token_val[-15:] if len(token_val) > 15 else ''}\n" if token_val else "Auth Token: NONE\n"
        log_data = (
            f"\n--- REQUEST ---\n"
            f"Method: {request.method}\n"
            f"URL: {url}\n"
            f"Headers: {json.dumps({k: v for k, v in headers.items() if k.lower() != 'authorization'})}\n"
            f"{auth_snippet}"
        )
        await anyio.to_thread.run_sync(write_log_sync, log_data)
    except Exception:
        pass

async def log_response_async(status_code: int, content: bytes):
    try:
        log_data = (
            f"Response Status: {status_code}\n"
            f"Response Content: {content.decode('utf-8', errors='ignore')[:1000]}\n"
            f"---------------\n"
        )
        await anyio.to_thread.run_sync(write_log_sync, log_data)
    except Exception:
        pass

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize shared AsyncClient and store it in app.state
    async with httpx.AsyncClient(timeout=30.0) as client:
        app.state.client = client
        yield

app = FastAPI(title="Expense Tracking API Gateway", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:5174,http://localhost:5175").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def decode_user_id(authorization: str | None) -> str | None:
    if not authorization or not authorization.startswith("Bearer "):
        return None
    token = authorization.removeprefix("Bearer ").strip()
    try:
        payload = token.split(".")[1]
        payload += "=" * (-len(payload) % 4)
        data = json.loads(base64.urlsafe_b64decode(payload.encode()))
        return str(data.get("userId")) if data.get("userId") else None
    except Exception:
        return None


async def proxy(request: Request, target_base: str, path: str, extra_headers: dict[str, str] | None = None) -> Response:
    body = await request.body()
    headers = {
        key: value
        for key, value in request.headers.items()
        if key.lower() not in {"host", "content-length"}
    }
    if extra_headers:
        headers.update(extra_headers)
    url = f"{target_base}{path}"
    
    await log_request_async(request, url, headers)

    client = request.app.state.client
    upstream = await client.request(
        request.method,
        url,
        params=request.query_params,
        content=body,
        headers=headers,
    )
    excluded = {"content-encoding", "transfer-encoding", "connection"}
    response_headers = {k: v for k, v in upstream.headers.items() if k.lower() not in excluded}
    
    await log_response_async(upstream.status_code, upstream.content)

    return Response(content=upstream.content, status_code=upstream.status_code, headers=response_headers, media_type=upstream.headers.get("content-type"))


@app.get("/health")
async def health(request: Request) -> dict[str, Any]:
    client = request.app.state.client
    spring = await client.get(f"{SPRING_URL}/api/categories")
    mongo = await client.get(f"{MONGO_SERVICE_URL}/health")
    return {
        "status": "ok",
        "springReachable": spring.status_code in {200, 401, 403},
        "mongoReachable": mongo.status_code == 200,
    }


@app.api_route("/api/auth/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def auth_proxy(path: str, request: Request):
    return await proxy(request, SPRING_URL, f"/api/auth/{path}")


@app.api_route("/api/categories", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
@app.api_route("/api/categories/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def category_proxy(request: Request, path: str = ""):
    suffix = f"/{path}" if path else ""
    return await proxy(request, SPRING_URL, f"/api/categories{suffix}")


@app.api_route("/api/expenses", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
@app.api_route("/api/expenses/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def expense_proxy(request: Request, background_tasks: BackgroundTasks, path: str = ""):
    suffix = f"/{path}" if path else ""
    response = await proxy(request, SPRING_URL, f"/api/expenses{suffix}")
    if request.method == "POST" and response.status_code in {200, 201}:
        background_tasks.add_task(store_embedding_from_response, request, response)
    return response


@app.api_route("/api/income", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
@app.api_route("/api/income/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def income_proxy(request: Request, path: str = ""):
    suffix = f"/{path}" if path else ""
    return await proxy(request, SPRING_URL, f"/api/income{suffix}")


@app.api_route("/api/summary", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
@app.api_route("/api/summary/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def summary_proxy(request: Request, path: str = ""):
    suffix = f"/{path}" if path else ""
    return await proxy(request, SPRING_URL, f"/api/summary{suffix}")


@app.api_route("/api/admin/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def admin_proxy(path: str, request: Request):
    return await proxy(request, SPRING_URL, f"/api/admin/{path}")


@app.api_route("/api/logs", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
@app.api_route("/api/logs/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def logs_proxy(request: Request, path: str = "", authorization: str | None = Header(default=None)):
    user_id = decode_user_id(authorization)
    suffix = f"/{path}" if path else ""
    return await proxy(request, MONGO_SERVICE_URL, f"/api/logs{suffix}", {"x-user-id": user_id} if user_id else None)


@app.api_route("/api/activity", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
@app.api_route("/api/activity/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def activity_proxy(request: Request, path: str = "", authorization: str | None = Header(default=None)):
    user_id = decode_user_id(authorization)
    suffix = f"/{path}" if path else ""
    return await proxy(request, MONGO_SERVICE_URL, f"/api/activity{suffix}", {"x-user-id": user_id} if user_id else None)


@app.api_route("/api/search", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
@app.api_route("/api/search/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
async def search_proxy(request: Request, path: str = "", authorization: str | None = Header(default=None)):
    user_id = decode_user_id(authorization)
    suffix = f"/{path}" if path else ""
    return await proxy(request, MONGO_SERVICE_URL, f"/api/search{suffix}", {"x-user-id": user_id} if user_id else None)


async def store_embedding_from_response(request: Request, response: Response) -> None:
    authorization = request.headers.get("authorization")
    user_id = decode_user_id(authorization)
    if not user_id:
      return
    try:
        expense = json.loads(response.body.decode())
        payload = {
            "userId": user_id,
            "expenseId": expense["id"],
            "title": expense["title"],
            "category": expense.get("category"),
            "amount": expense.get("amount"),
            "date": expense.get("date"),
            "note": expense.get("note"),
        }
        client = request.app.state.client
        await client.post(f"{MONGO_SERVICE_URL}/api/embeddings/expense", json=payload, headers={"x-user-id": user_id})
        await client.post(
            f"{MONGO_SERVICE_URL}/api/logs",
            json={"action": "expense_created", "payload": payload},
            headers={"x-user-id": user_id},
        )
    except Exception:
        return
