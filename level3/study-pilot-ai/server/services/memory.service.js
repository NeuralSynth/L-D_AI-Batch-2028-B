import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

export const CONVERSATION_ID = /^[a-zA-Z0-9_-]{1,100}$/;

export async function getHistory(conversationId) {
  const messages = await Message.find({
    conversationId,
  })
    .sort({
      createdAt: 1,
      _id: 1,
    })
    .lean();

  return messages.map((message) => ({
    role: message.role,
    content: message.content,
  }));
}

// Not atomic. If the message write fails after the upsert, the conversation is
// left without this turn, the client gets a 500, and sending again repairs it.
export async function saveTurn(
  conversationId,
  userMessage,
  assistantMessage
) {
  await Conversation.updateOne(
    { _id: conversationId },
    {
      $setOnInsert: {
        title: userMessage.slice(0, 100),
      },
    },
    { upsert: true }
  );

  await Message.insertMany([
    {
      conversationId,
      role: "user",
      content: userMessage,
    },
    {
      conversationId,
      role: "assistant",
      content: assistantMessage,
    },
  ]);
}