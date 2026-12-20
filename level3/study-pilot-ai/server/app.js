import express from "express";
import cors from "cors";
import goals from "./routes/goals.js";
import plans from "./routes/plans.js";
import ai from "./routes/ai.js";
import conversations from "./routes/conversations.js";
const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
// Room for a 50,000-character plan in any script.
app.use(express.json({ limit: "300kb" }));
app.get("/", (req, res) => res.json({ message: "StudyPilot API is running" }));
app.use("/api/goals", goals);
app.use("/api/plans", plans);
app.use("/api/ai", ai);
app.use("/api/conversations", conversations);
app.use((req, res) => res.status(404).json({ error: "Route not found" }));
app.use((err, req, res, next) => {
  if (err.name === "ValidationError" || err.name === "CastError")
    return res.status(400).json({ error: err.message });
  // Set by httpError() and by express.json() for malformed or oversized bodies.
  if (err.status) return res.status(err.status).json({ error: err.message });
  console.error(err.name);
  res.status(500).json({ error: "Server error" });
});

export default app;
