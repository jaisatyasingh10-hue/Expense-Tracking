import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import morgan from "morgan";
import connectDB from "./config/connectDB.js";
import * as controller from "./controller/controller.js";

dotenv.config();

const PORT = Number(process.env.PORT || 8082);

// Connect to MongoDB
connectDB();

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

// Health endpoint
app.get("/health", controller.getHealth);

// Routes
app.post("/api/logs", controller.addLog);
app.get("/api/logs", controller.fetchLogs);
app.post("/api/activity", controller.addActivity);
app.post("/api/embeddings/expense", controller.saveEmbedding);
app.post("/api/search", controller.search);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
