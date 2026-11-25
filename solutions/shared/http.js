import express from "express";

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const isText = (value) => typeof value === "string" && value.trim() !== "";

// Returns the named body fields trimmed, or throws a 400.
export function requireText(body, fields) {
  return Object.fromEntries(
    fields.map((field) => {
      if (!isText(body?.[field])) {
        throw new HttpError(400, `${field} must be a non-empty string`);
      }
      return [field, body[field].trim()];
    }),
  );
}

export function requireOneOf(value, field, allowed) {
  if (!allowed.includes(value)) {
    throw new HttpError(400, `${field} must be one of: ${allowed.join(", ")}`);
  }
  return value;
}

export function requireTextArray(value, field) {
  if (!Array.isArray(value) || !value.every(isText)) {
    throw new HttpError(400, `${field} must be an array of non-empty strings`);
  }
  return value.map((item) => item.trim());
}

// Runs a model call that resolves to text. Failures and empty answers become a 502.
export async function askModel(call) {
  let text;
  try {
    text = await call();
  } catch (error) {
    console.error("AI call failed:", error.message);
    throw new HttpError(502, "AI service failed");
  }
  if (!isText(text)) throw new HttpError(502, "AI returned an empty response");
  return text.trim();
}

export function createApp(routes) {
  const app = express();
  app.use(express.json());
  for (const [path, router] of Object.entries(routes)) app.use(path, router);

  app.use((req, res) => res.status(404).json({ error: "Route not found" }));
  app.use((err, req, res, next) => {
    if (err.name === "ValidationError") {
      return res.status(400).json({ error: err.message });
    }
    // Set by HttpError and by express.json() for malformed or oversized bodies.
    if (err.status) return res.status(err.status).json({ error: err.message });
    console.error("Server error:", err.name, err.message);
    res.status(500).json({ error: "Server error" });
  });
  return app;
}

export function listen(app) {
  const port = process.env.PORT || 5001;
  app.listen(port, (error) => {
    if (error) throw error;
    console.log(`API listening on http://localhost:${port}`);
  });
}
