import { askModel } from "../../../shared/http.js";
import { buildEvaluatorPrompt, INTERVIEWER_PROMPT } from "./prompts.js";

const describe = ({ role, experienceLevel, topics }) => ({ role, experienceLevel, topics });

export function createInterviewService(llm) {
  const ask = (systemPrompt, data) =>
    askModel(async () => {
      const message = await llm.invoke([
        { role: "system", content: systemPrompt },
        { role: "user", content: JSON.stringify(data) },
      ]);
      return message.text;
    });

  return {
    generateQuestions: (profile, questionCount) =>
      ask(INTERVIEWER_PROMPT, { profile: describe(profile), questionCount }),
    reviewAnswer: (profile, { question, answer, rubric }) =>
      ask(buildEvaluatorPrompt(rubric), { profile: describe(profile), question, answer }),
  };
}
