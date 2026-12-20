import { findOr404 } from "../../../shared/db.js";
import { HttpError, requireOneOf, requireText, requireTextArray } from "../../../shared/http.js";
import { AnswerReview, EXPERIENCE_LEVELS, InterviewProfile, PracticeSet } from "./models.js";
import { RUBRIC_NAMES } from "./prompts.js";

export const createControllers = (service) => ({
  async createProfile(req, res) {
    const { role } = requireText(req.body, ["role"]);
    const experienceLevel = requireOneOf(req.body.experienceLevel, "experienceLevel", EXPERIENCE_LEVELS);
    const topics = requireTextArray(req.body.topics, "topics");
    res.status(201).json(await InterviewProfile.create({ role, experienceLevel, topics }));
  },

  async listProfiles(req, res) {
    res.json(await InterviewProfile.find().sort({ createdAt: -1 }));
  },

  async generatePractice(req, res) {
    const { profileId, questionCount } = req.body ?? {};
    if (!Number.isInteger(questionCount) || questionCount < 1 || questionCount > 10) {
      throw new HttpError(400, "questionCount must be a whole number from 1 to 10");
    }
    const profile = await findOr404(InterviewProfile, profileId, "profile");
    const questionsText = await service.generateQuestions(profile, questionCount);
    res.status(201).json(await PracticeSet.create({ profileId, questionsText }));
  },

  async reviewAnswer(req, res) {
    const { question, answer } = requireText(req.body, ["question", "answer"]);
    const { profileId, rubric = "conceptual" } = req.body;
    requireOneOf(rubric, "rubric", RUBRIC_NAMES);
    const profile = await findOr404(InterviewProfile, profileId, "profile");

    // Validated before the model call, so an oversized answer costs nothing.
    const review = new AnswerReview({ profileId, question, answer, rubric });
    await review.validate(["question", "answer"]);
    review.feedback = await service.reviewAnswer(profile, { question, answer, rubric });
    res.status(201).json(await review.save());
  },

  async listReviews(req, res) {
    const profile = await findOr404(InterviewProfile, req.params.id, "profile");
    res.json(await AnswerReview.find({ profileId: profile._id }).sort({ createdAt: -1 }));
  },
});
