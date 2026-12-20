import { listen } from "../../shared/http.js";
import { llm } from "../../shared/llm.js";
import { createTutorApp } from "./app.js";
import { memoryStages } from "./memory.js";

// MEMORY=stateless or MEMORY=array runs the earlier milestones.
const stage = process.env.MEMORY || "map";
if (!memoryStages[stage]) throw new Error(`MEMORY must be one of: ${Object.keys(memoryStages)}`);
console.log("Memory stage:", stage);
listen(createTutorApp(llm, memoryStages[stage]()));
