# Expense Tracking Backend

This backend completes the review-1 architecture for the Expense Tracking and Visualization Application.

## Services

- Spring Boot SQL API (`spring-api`): `http://localhost:8081`
- Node.js MongoDB API: `http://localhost:8082`
- FastAPI Gateway: `http://localhost:8000`
- PostgreSQL: `localhost:5432`
- pgAdmin: `http://localhost:5050`
- MongoDB: `localhost:27017`

Default admin login for the application:

- username: `admin`
- password: `admin123`

## Run With Docker

```bash
docker compose up --build
```

Open pgAdmin at `http://localhost:5050`.

- email: `admin@expense.local`
- password: `admin123`
- host: `postgres`
- database: `expense_tracker`
- username: `expense_user`
- password: `expense_pass`

## Frontend Environment

Create `.env` in the React project root:

```env
VITE_API_BASE_URL=http://localhost:8000
```

The frontend should call the FastAPI gateway only. The gateway forwards requests to Spring Boot or Node.js.
