import { askModel } from "../../../shared/http.js";
import { REVIEWER_PROMPT } from "./prompts.js";

export const createReviewService = (llm) => ({
  draftReview(rubric, submission) {
    const { title, assignmentInstructions, criteria } = rubric;
    const { projectName, summary, codeExcerpt } = submission;
    const data = {
      rubric: { title, assignmentInstructions, criteria },
      submission: { projectName, summary, codeExcerpt: codeExcerpt || "(no code supplied)" },
    };
    return askModel(async () => {
      const message = await llm.invoke([
        { role: "system", content: REVIEWER_PROMPT },
        { role: "user", content: JSON.stringify(data) },
      ]);
      return message.text;
    });
  },
});
