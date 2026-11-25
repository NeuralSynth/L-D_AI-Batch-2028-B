import "dotenv/config";
import { ChatGoogle } from "@langchain/google";

for (const name of ["GEMINI_API_KEY", "GEMINI_MODEL"]) {
  if (!process.env[name]) throw new Error(`Missing ${name} in .env`);
}

export const llm = new ChatGoogle({
  model: process.env.GEMINI_MODEL,
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.3,
  maxRetries: 2,
  maxOutputTokens: 5000,
});
