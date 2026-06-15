import mongoose from "mongoose";

const LogSchema = new mongoose.Schema({
  userId: { type: String, required: false },
  action: { type: String, default: "expense_event" },
  payload: { type: mongoose.Schema.Types.Mixed, default: {} },
  createdAt: { type: Date, default: Date.now }
}, { collection: "expense_logs" });

const ActivitySchema = new mongoose.Schema({
  userId: { type: String, required: false },
  eventType: { type: String, default: "view" },
  details: { type: mongoose.Schema.Types.Mixed, default: {} },
  createdAt: { type: Date, default: Date.now }
}, { collection: "user_activity" });

const EmbeddingSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  expenseId: { type: String, required: true },
  text: { type: String, required: true },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  embedding: { type: [Number], required: true },
  updatedAt: { type: Date, default: Date.now }
}, { collection: "expense_embeddings" });

// Add indices
EmbeddingSchema.index({ userId: 1, expenseId: 1 }, { unique: true });
LogSchema.index({ userId: 1, createdAt: -1 });
ActivitySchema.index({ userId: 1, createdAt: -1 });

export const Log = mongoose.model("Log", LogSchema);
export const Activity = mongoose.model("Activity", ActivitySchema);
export const Embedding = mongoose.model("Embedding", EmbeddingSchema);

// Export a placeholder Task model matching the filename
const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  completed: { type: Boolean, default: false }
});
export const Task = mongoose.model("Task", TaskSchema);
