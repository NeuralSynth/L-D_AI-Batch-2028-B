import { connectDB } from "../../../shared/db.js";
import { listen } from "../../../shared/http.js";
import { llm } from "../../../shared/llm.js";
import { createInterviewApp } from "./app.js";

await connectDB();
listen(createInterviewApp(llm));
