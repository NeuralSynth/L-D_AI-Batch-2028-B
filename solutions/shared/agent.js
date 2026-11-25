import { createMiddleware, ToolMessage } from "langchain";
import { askModel } from "./http.js";

// Logs every tool the runtime actually executes, including Tavily.
export const logTools = createMiddleware({
  name: "LogTools",
  wrapToolCall: (request, handler) => {
    console.log("[tool]", request.toolCall.name, JSON.stringify(request.toolCall.args));
    return handler(request);
  },
});

// Prompts ask for real links, but only code can guarantee it: a URL that no
// tool returned is removed from the answer.
export function removeUnretrievedLinks(text, evidence) {
  return text.replace(/https?:\/\/[^\s<>()[\]"'`*|]+/g, (match) => {
    const url = match.replace(/[.,;:!?]+$/, "");
    return evidence.includes(url) ? match : "[unverified link removed]";
  });
}

// Returns only the final answer, never the intermediate tool messages.
export const runAgent = (agent, prompt) =>
  askModel(async () => {
    const { messages } = await agent.invoke({
      messages: [{ role: "user", content: prompt }],
    });
    const evidence = messages
      .filter((message) => ToolMessage.isInstance(message))
      .map((message) => message.text)
      .join("\n");
    return removeUnretrievedLinks(messages.at(-1).text, evidence);
  });
