import { findOr404, requireId } from "../../../shared/db.js";
import { HttpError, requireText } from "../../../shared/http.js";
import { Review, Rubric, Submission } from "./models.js";

export const createControllers = (service) => ({
  async createRubric(req, res) {
    const { title, criteria, assignmentInstructions } = req.body ?? {};
    res.status(201).json(await Rubric.create({ title, criteria, assignmentInstructions }));
  },

  async listRubrics(req, res) {
    res.json(await Rubric.find().sort({ createdAt: -1 }));
  },

  async createSubmission(req, res) {
    const { rubricId, projectName, summary, codeExcerpt } = req.body ?? {};
    await findOr404(Rubric, rubricId, "rubric");
    res.status(201).json(await Submission.create({ rubricId, projectName, summary, codeExcerpt }));
  },

  async listSubmissions(req, res) {
    res.json(await Submission.find().populate("rubricId", "title").sort({ createdAt: -1 }));
  },

  async createReview(req, res) {
    const submission = await findOr404(Submission, req.params.id, "submission");
    const rubric = await findOr404(Rubric, String(submission.rubricId), "rubric");
    const draftFeedback = await service.draftReview(rubric, submission);
    res.status(201).json(await Review.create({ submissionId: submission._id, draftFeedback }));
  },

  async listReviews(req, res) {
    const submission = await findOr404(Submission, req.params.id, "submission");
    res.json(await Review.find({ submissionId: submission._id }).sort({ createdAt: -1 }));
  },

  async approveReview(req, res) {
    const { finalFeedback } = requireText(req.body, ["finalFeedback"]);
    // Matching on status makes the transition atomic: of two simultaneous
    // approvals, only one can find a draft.
    const approved = await Review.findOneAndUpdate(
      { _id: requireId(req.params.id, "review"), status: "draft" },
      { finalFeedback, status: "approved" },
      { returnDocument: "after", runValidators: true },
    );
    const review = approved ?? (await findOr404(Review, req.params.id, "review"));
    // Also runs on a repeat approval, so a retry repairs a submission whose
    // own update failed the first time.
    await Submission.updateOne({ _id: review.submissionId }, { status: "reviewed" });
    if (!approved) throw new HttpError(409, "Review is already approved");
    res.json(approved);
  },
});
