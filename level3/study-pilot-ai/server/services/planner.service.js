import { llm } from "./llm.service.js";
import { httpError } from "./httpError.js";

import {
  STUDY_PLANNER_SYSTEM_PROMPT,
  buildStudyPlannerPrompt,
} from "../prompts/PlanGenerationPrompt.js";

export async function generateStudyPlan(goal, days) {

  // Step 1 — Build the dynamic user prompt
  const prompt = buildStudyPlannerPrompt(goal, days);

  console.log(prompt)

  // Step 2 — Prepare messages
  const messages = [
    {
      role: "system",
      content: STUDY_PLANNER_SYSTEM_PROMPT,
    },
    {
      role: "user",
      content: prompt,
    },
  ];

  // Step 3 — Invoke the LLM
  let result;
  try {
    result = await llm.invoke(messages);
  } catch (error) {
    console.error("LLM Error:", error.name);
    throw httpError(502, "Failed to generate a study plan");
  }

  // Step 4 — Extract AI response
  const generatedPlan = result.text?.trim();

  // Step 5 — Validate AI response
  if (!generatedPlan) {
    throw httpError(502, "AI returned an empty study plan");
  }

  // Step 6 — Return the generated plan
  return generatedPlan;
}