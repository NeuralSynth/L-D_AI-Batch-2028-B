import { Router } from "express";
import { createAgent, tool } from "langchain";
import * as z from "zod";
import { logTools, runAgent } from "../shared/agent.js";
import { requireText } from "../shared/http.js";

// Fictional starter data from the assignment.
const universityInformation = [
  { topic: "attendance", information: "Students must maintain a minimum attendance of 75%." },
  { topic: "examination", information: "End-term examinations begin on December 15." },
  { topic: "fees", information: "The semester fee payment deadline is December 5." },
  { topic: "library", information: "The library is open from 8 AM to 10 PM." },
  { topic: "assignments", information: "Late submissions carry a penalty of 10% per day." },
  { topic: "scholarship", information: "Students with a CGPA above 9 are eligible to apply for a merit scholarship." },
];
const topics = universityInformation.map((entry) => entry.topic);

// Prefix matching without a plural "s" covers "exams", "fee" and "library timings".
export function findUniversityInformation(topic) {
  const wanted = topic.trim().toLowerCase().replace(/s$/, "");
  const match =
    wanted &&
    universityInformation.find(
      (entry) => entry.topic.startsWith(wanted) || wanted.startsWith(entry.topic.replace(/s$/, "")),
    );
  return match || { error: "No information found for this topic", availableTopics: topics };
}

export const universityTool = tool(
  ({ topic }) => JSON.stringify(findUniversityInformation(topic)),
  {
    name: "get_university_information",
    description:
      "Look up the official university policy, date or timing for one topic. Call once per topic.",
    schema: z.object({
      topic: z.string().describe(`One topic, such as: ${topics.join(", ")}`),
    }),
  },
);

const SYSTEM_PROMPT = `
You are a university helpdesk assistant.

- The tool covers these topics: ${topics.join(", ")}. Call it for every university question, once per topic involved.
- State only university facts the tool returned. If it has no information, say the information is unavailable and suggest contacting academic administration.
- Do not invent consequences, exceptions or guarantees. Being eligible to apply is not being guaranteed an award.
- Apply returned facts to the student's situation, for example whether a time falls within opening hours.
- Reply in clear, brief natural language.`;

export function helpdeskRouter({ llm }) {
  const agent = createAgent({
    model: llm,
    tools: [universityTool],
    systemPrompt: SYSTEM_PROMPT,
    middleware: [logTools],
  });
  const router = Router();

  router.post("/chat", async (req, res) => {
    const { prompt } = requireText(req.body, ["prompt"]);
    res.json({ response: await runAgent(agent, prompt) });
  });

  return router;
}
