// CLASS 3 LIVE CODING: intentionally unimplemented.
// Generate: validate goal ID, load goal, build prompt, invoke LLM, save plan.
// Chat: validate prompt, invoke LLM (stateless), return {response}.


import { llm } from '../services/llm.service.js'
import { STUDY_ASSISTANT_SYSTEM_PROMPT } from '../prompts/ChatSystemPrompt.js';

import StudyGoal from '../models/StudyGoal.js';
import StudyPlan from "../models/StudyPlan.js"
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

import { generateStudyPlan } from '../services/planner.service.js';

import {
  getHistory,
  saveTurn,
} from "../services/memory.service.js";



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
      !/^[a-zA-Z0-9_-]{1,100}$/.test(conversationId)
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


// Memory , Context

// Retrieve all saved conversations with their complete message history.
export async function getConversations(req, res) {
  // This classroom app has no authentication or conversation ownership yet.
  if (process.env.NODE_ENV === "production") {
    return res.status(403).json({
      error: "Conversation history requires authentication in production",
    });
  }

  try {
    const conversations = await Conversation.find({})
      .sort({ updatedAt: -1, _id: 1 })
      .lean();

    const conversationIds = conversations.map((conversation) => conversation._id);

    const messages = await Message.find({
      conversationId: { $in: conversationIds },
    })
      .sort({ createdAt: 1, _id: 1 })
      .lean();

    // Group messages by conversation ID instead of querying once per chat.
    const messagesByConversation = new Map();

    for (const message of messages) {
      if (!messagesByConversation.has(message.conversationId)) {
        messagesByConversation.set(message.conversationId, []);
      }

      messagesByConversation.get(message.conversationId).push(message);
    }

    const history = conversations.map((conversation) => ({
      ...conversation,
      messages: messagesByConversation.get(conversation._id) || [],
    }));

    res.set("Cache-Control", "no-store");
    return res.status(200).json({ conversations: history });
  } catch (error) {
    console.error("Conversation History Error:", error.name);

    return res.status(500).json({
      error: "Failed to fetch conversations",
    });
  }
}
