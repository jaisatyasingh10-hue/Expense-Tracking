import * as taskService from "../service/taskService.js";
import * as vectorService from "../service/vectorService.js";

function authUserId(req) {
  return req.header("x-user-id") || req.body.userId || req.query.userId;
}

export const getHealth = (_req, res) => {
  res.json({ status: "ok", service: "mongo-service" });
};

export const addLog = async (req, res) => {
  try {
    const userId = authUserId(req);
    const { action, payload } = req.body;
    const result = await taskService.createLog(userId, action, payload);
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const fetchLogs = async (req, res) => {
  try {
    const userId = authUserId(req);
    const result = await taskService.getLogs(userId);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const addActivity = async (req, res) => {
  try {
    const userId = authUserId(req);
    const { eventType, details } = req.body;
    const result = await taskService.createActivity(userId, eventType, details);
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const saveEmbedding = async (req, res) => {
  try {
    const userId = authUserId(req);
    const result = await vectorService.storeExpenseEmbedding(req.body, userId);
    res.status(201).json({ message: "embedding stored", ...result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const search = async (req, res) => {
  try {
    const userId = authUserId(req);
    const { query, limit } = req.body;
    const results = await vectorService.searchExpenses(query, limit, userId);
    res.json({ query, results });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
