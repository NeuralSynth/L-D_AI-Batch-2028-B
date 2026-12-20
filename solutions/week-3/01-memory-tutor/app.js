import { Router } from "express";
import { askModel, createApp, HttpError, requireText } from "../../shared/http.js";
import { TUTOR_PROMPT } from "./prompt.js";

function requireConversationId(id) {
  if (typeof id !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(id)) {
    throw new HttpError(400, "conversationId must be 1-100 letters, digits, hyphens or underscores");
  }
  return id;
}

export function createTutorApp(llm, memory) {
  const router = Router();

  router.post("/chat", async (req, res) => {
    const { prompt } = requireText(req.body, ["prompt"]);
    const conversationId = requireConversationId(req.body.conversationId);

    const response = await askModel(async () => {
      const message = await llm.invoke([
        { role: "system", content: TUTOR_PROMPT },
        ...memory.getHistory(conversationId),
        { role: "user", content: prompt },
      ]);
      return message.text;
    });
    // Reached only after a successful, non-empty answer.
    memory.saveTurn(conversationId, prompt, response);
    res.json({ conversationId, response });
  });

  router.delete("/conversations/:id", (req, res) => {
    memory.clear(requireConversationId(req.params.id));
    res.status(204).end();
  });

  return createApp({ "/api/tutor": router });
}
