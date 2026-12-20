import { randomUUID } from "node:crypto";
import { llm } from '../services/llm.service.js'
import { STUDY_ASSISTANT_SYSTEM_PROMPT } from '../prompts/ChatSystemPrompt.js';

import StudyGoal from '../models/StudyGoal.js';
import StudyPlan from "../models/StudyPlan.js"
import { generateStudyPlan } from '../services/planner.service.js';
import { countPlanDays } from "../services/planDays.js";
import { httpError } from "../services/httpError.js";

import {
  CONVERSATION_ID,
  getHistory,
  saveTurn,
} from "../services/memory.service.js";



// Loads a goal that can be planned. Hours and deadline always come from MongoDB.
async function loadPlannableGoal(goalId) {
  if (typeof goalId !== "string" || !/^[a-f\d]{24}$/i.test(goalId)) {
    throw httpError(400, "A valid goal ID is required");
  }
  const goal = await StudyGoal.findById(goalId);
  if (!goal) throw httpError(404, "Study goal not found");
  return { goal, days: countPlanDays(goal.deadline) };
}

function savePlan(goal, generatedPlan, previewId) {
  return StudyPlan.create({
    goalId: goal._id,
    title: `AI Study Plan: ${goal.subject}`.slice(0, 120),
    generatedPlan,
    source: "ai",
    previewId,
  });
}

// Class 3 endpoint: generates and saves in one step, without student approval.
export async function generatePlan(req, res) {
  const { goal, days } = await loadPlannableGoal(req.body?.goalId);
  res.status(201).json(await savePlan(goal, await generateStudyPlan(goal, days)));
}

// Generates a draft. Writes nothing to the database.
export async function previewPlan(req, res) {
  const { goal, days } = await loadPlannableGoal(req.body?.goalId);
  const generatedPlan = await generateStudyPlan(goal, days);
  res.json({
    goalId: goal._id,
    days,
    availableHours: days * goal.hoursPerDay,
    goalVersion: goal.updatedAt.toISOString(),
    previewId: randomUUID(),
    generatedPlan,
  });
}

// Saves the draft the student approved. Does not call the model.
export async function confirmPlan(req, res) {
  const { goalId, goalVersion, generatedPlan, previewId } = req.body ?? {};
  if (typeof generatedPlan !== "string" || !generatedPlan.trim()) {
    throw httpError(400, "The plan text is required");
  }
  if (typeof goalVersion !== "string" || !goalVersion) {
    throw httpError(400, "The goal version from the preview is required");
  }
  if (previewId !== undefined && (typeof previewId !== "string" || !previewId)) {
    throw httpError(400, "The preview ID must be a non-empty string");
  }

  const { goal } = await loadPlannableGoal(goalId);
  if (goal.updatedAt.toISOString() !== goalVersion) {
    throw httpError(409, "This goal changed after the preview. Generate a new preview.");
  }

  try {
    const plan = await savePlan(goal, generatedPlan, previewId);
    res.status(201).json(plan);
  } catch (error) {
    // 11000 is a duplicate key: this preview is already saved, for example by a double click.
    if (error.code !== 11000) throw error;
    res.json(await StudyPlan.findOne({ previewId }));
  }
}



export async function chat(req, res) {
  try {
    const { prompt, conversationId } = req.body ?? {};

    // Step 1 — Validate prompt
    if (typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({
        error: "A valid prompt is required",
      });
    }

    // Step 2 — Validate conversation ID
    if (
      typeof conversationId !== "string" ||
      !CONVERSATION_ID.test(conversationId)
    ) {
      return res.status(400).json({
        error: "A valid conversation ID is required",
      });
    }

    const userMessage = prompt.trim();

    // Step 3 — Retrieve persistent memory
    const history = await getHistory(conversationId);

    // Step 4 — Assemble context
    const messages = [
      {
        role: "system",
        content: STUDY_ASSISTANT_SYSTEM_PROMPT,
      },
      ...history,
      {
        role: "user",
        content: userMessage,
      },
    ];

    // Step 5 — Invoke LLM
    let result;

    try {
      result = await llm.invoke(messages);
    } catch (error) {
      console.error("LLM Error:", error.name);

      return res.status(502).json({
        error: "Failed to generate AI response",
      });
    }

    const response = result.text?.trim();

    if (!response) {
      return res.status(502).json({
        error: "AI returned an empty response",
      });
    }

    // Step 6 — Persist conversation turn
    await saveTurn(
      conversationId,
      userMessage,
      response
    );

    // Step 7 — Return response
    return res.status(200).json({
      conversationId,
      response,
    });

  } catch (error) {
    console.error("Chat Error:", error.name);

    return res.status(500).json({
      error: "Failed to process conversation",
    });
  }
}
