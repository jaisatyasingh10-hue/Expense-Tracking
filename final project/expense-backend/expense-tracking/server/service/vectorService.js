import { createHash } from "node:crypto";
import { Embedding, Activity } from "../model/task.js";

const VECTOR_SIZE = 64;

export const textToEmbedding = (text) => {
  const vector = Array(VECTOR_SIZE).fill(0);
  const tokens = String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  for (const token of tokens) {
    const hash = createHash("sha256").update(token).digest();
    const index = hash[0] % VECTOR_SIZE;
    const sign = hash[1] % 2 === 0 ? 1 : -1;
    vector[index] += sign * (1 + token.length / 10);
  }

  const magnitude = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  return vector.map(value => value / magnitude);
};

export const cosine = (a, b) => {
  return a.reduce((sum, value, index) => sum + value * b[index], 0);
};

export const storeExpenseEmbedding = async (payload, userId) => {
  const { expenseId, title, category, amount, date, note } = payload;
  if (!userId || !expenseId || !title) {
    throw new Error("userId, expenseId and title are required");
  }
  const text = `${title} ${category || ""} ${amount || ""} ${date || ""} ${note || ""}`;
  const doc = {
    userId: String(userId),
    expenseId: String(expenseId),
    text,
    metadata: { title, category, amount, date, note },
    embedding: textToEmbedding(text),
    updatedAt: new Date()
  };
  await Embedding.updateOne(
    { userId: doc.userId, expenseId: doc.expenseId },
    { $set: doc },
    { upsert: true }
  );
  return { expenseId: doc.expenseId };
};

export const searchExpenses = async (query, limit, userId) => {
  if (!userId || !query) {
    throw new Error("userId and query are required");
  }

  const queryVector = textToEmbedding(query);
  const docs = await Embedding.find({ userId: String(userId) }).lean();
  
  const results = docs
    .map(doc => ({
      expenseId: doc.expenseId,
      score: Number(cosine(queryVector, doc.embedding).toFixed(4)),
      text: doc.text,
      metadata: doc.metadata
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, Number(limit || 5));

  await Activity.create({
    userId: String(userId),
    eventType: "semantic_search",
    details: { query, resultCount: results.length }
  });

  return results;
};
