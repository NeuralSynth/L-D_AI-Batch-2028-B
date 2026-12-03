// CLASS 3 LIVE CODING: intentionally unimplemented.
// Generate: validate goal ID, load goal, build prompt, invoke LLM, save plan.
// Chat: validate prompt, invoke LLM (stateless), return {response}.


import { llm } from '../services/llm.service.js'
import { STUDY_ASSISTANT_SYSTEM_PROMPT } from '../prompts/ChatSystemPrompt.js';

import StudyGoal from '../models/StudyGoal.js';
import StudyPlan from "../models/StudyPlan.js"

import { generateStudyPlan } from '../services/planner.service.js';



export async function generatePlan(req, res) {
  try {

    // Step 1 — Extract goal ID
    const { goalId } = req.body ?? {};

    // Step 2 — Validate goal ID
    if (
      typeof goalId !== "string"
    ) {
      return res.status(400).json({
        error: "A valid goal ID is required",
      });
    }

    // Step 3 — Fetch goal from MongoDB
    const goal = await StudyGoal.findById(goalId);

    if (!goal) {
      return res.status(404).json({
        error: "Study goal not found",
      });
    }

    // Step 4 — Calculate available days
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const deadline = new Date(goal.deadline);
    deadline.setUTCHours(0, 0, 0, 0);

    const days =
      Math.round(
        (deadline - today) /
        (1000 * 60 * 60 * 24)
      ) + 1;

    if (days <= 0) {
      return res.status(400).json({
        error: "Study goal deadline has already passed",
      });
    }

    // Keep the initial demo within the output budget
    if (days > 30) {
      return res.status(400).json({
        error: "AI plans currently support up to 30 days",
      });
    }

    // Step 5 — Generate study plan using AI
    const generatedPlan = await generateStudyPlan(
      goal,
      days
    );

    // Step 6 — Save generated plan in MongoDB
    const studyPlan = await StudyPlan.create({
      goalId: goal._id,

      title: `AI Study Plan: ${goal.subject}`.slice(0, 120),

      generatedPlan,

      source: "ai",

      tasks: [],
    });

    // Step 7 — Return saved study plan
    return res.status(201).json(studyPlan);

  } catch (error) {
    console.error("Plan Generation Error:", error.message);

    return res.status(500).json({
      error: "Failed to generate study plan",
    });
  }




}




export async function chat(req, res) {
  try {

    const { prompt } = req.body ?? {};

    // STEP 2 — Validate user input.
    if (typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({
        error: "A non-empty prompt is required",
      });
    }

    const messages = [{ role: 'system', content: STUDY_ASSISTANT_SYSTEM_PROMPT },
    { role: 'user', content: prompt }]

    try {
      // STEP 3 — Call Gemini through LangChain.
      const result = await llm.invoke(messages);

      // STEP 4 — Extract generated text.
      const response = result.content

      // System Prompt 

      // STEP 5 — Return the same JSON contract.
      return res.json({
        response
      });


    } catch (error) {
      console.error("LangChain call failed:", error);

      return res.status(502).json({
        error: "AI service failed",
      });
    }





  } catch (error) {

  }
}
