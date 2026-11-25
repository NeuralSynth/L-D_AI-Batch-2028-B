import { GoogleGenAI } from "@google/genai";
import { TavilySearch } from "@langchain/tavily";
import { listen } from "../shared/http.js";
import { llm } from "../shared/llm.js";
import { createWeek1App } from "./app.js";

listen(
  createWeek1App({
    llm,
    ai: new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }), // native SDK, assignment 01
    model: process.env.GEMINI_MODEL,
    search: new TavilySearch({ maxResults: 5, topic: "general" }),
  }),
);
