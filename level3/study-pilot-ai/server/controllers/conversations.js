import Conversation from "../models/Conversation.js";
import { CONVERSATION_ID, getHistory } from "../services/memory.service.js";
import { httpError } from "../services/httpError.js";

// Conversation IDs do not prove ownership, and this classroom app has no login.
export function blockInProduction(req, res, next) {
  if (process.env.NODE_ENV === "production") {
    throw httpError(403, "Conversation history requires authentication in production");
  }
  res.set("Cache-Control", "no-store");
  next();
}

export async function listConversations(req, res) {
  const conversations = await Conversation.find().sort({ updatedAt: -1, _id: 1 }).lean();
  res.json(conversations.map(({ _id, title, updatedAt }) => ({ id: _id, title, updatedAt })));
}

export async function getMessages(req, res) {
  const { id } = req.params;
  if (!CONVERSATION_ID.test(id)) throw httpError(400, "A valid conversation ID is required");
  if (!(await Conversation.exists({ _id: id }))) throw httpError(404, "Conversation not found");
  res.json({ conversationId: id, messages: await getHistory(id) });
}
