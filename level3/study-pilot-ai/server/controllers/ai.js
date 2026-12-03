// CLASS 3 LIVE CODING: intentionally unimplemented.
// Generate: validate goal ID, load goal, build prompt, invoke LLM, save plan.
// Chat: validate prompt, invoke LLM (stateless), return {response}.


import { llm } from '../services/llm.service.js'
import { STUDY_ASSISTANT_SYSTEM_PROMPT } from '../prompts/ChatSystemPrompt.js';



export async function generatePlan(req, res) {
  res.status(501).json({ error: "AI plan generation will be implemented in class." });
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
