import { Log, Activity } from "../model/task.js";

export const createLog = async (userId, action, payload) => {
  const log = new Log({
    userId,
    action: action || "expense_event",
    payload: payload || {}
  });
  return await log.save();
};

export const getLogs = async (userId) => {
  const query = userId ? { userId } : {};
  return await Log.find(query).sort({ createdAt: -1 }).limit(100).lean();
};

export const createActivity = async (userId, eventType, details) => {
  const activity = new Activity({
    userId,
    eventType: eventType || "view",
    details: details || {}
  });
  return await activity.save();
};
