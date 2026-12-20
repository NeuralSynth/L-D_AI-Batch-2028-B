// Prints exactly what the model receives at each memory stage. Uses synthetic
// chats and a scripted model, so it needs no API key.
import { once } from "node:events";
import { createTutorApp } from "./app.js";
import { memoryStages } from "./memory.js";

const turns = [
  ["chat-a", "My preferred language is JavaScript."],
  ["chat-b", "My preferred language is Python."],
  ["chat-a", "Which language do I prefer?"],
];

for (const [stage, createMemory] of Object.entries(memoryStages)) {
  console.log(`\n=== ${stage} ===`);
  const llm = {
    async invoke([, ...messages]) {
      for (const { role, content } of messages) console.log(`    ${role}: ${content}`);
      return { text: "Noted." };
    },
  };
  const server = createTutorApp(llm, createMemory()).listen(0);
  await once(server, "listening");
  for (const [conversationId, prompt] of turns) {
    console.log(`  ${conversationId} -> model input (after the system prompt):`);
    await fetch(`http://localhost:${server.address().port}/api/tutor/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId, prompt }),
    });
  }
  server.closeAllConnections();
  server.close();
}
