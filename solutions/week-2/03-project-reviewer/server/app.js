import { Router } from "express";
import { createApp } from "../../../shared/http.js";
import { createControllers } from "./controllers.js";
import { createReviewService } from "./service.js";

export function createReviewerApp(llm) {
  const controllers = createControllers(createReviewService(llm));
  const router = Router();
  router.route("/rubrics").get(controllers.listRubrics).post(controllers.createRubric);
  router.route("/submissions").get(controllers.listSubmissions).post(controllers.createSubmission);
  router.route("/submissions/:id/reviews").get(controllers.listReviews).post(controllers.createReview);
  router.patch("/reviews/:id/approve", controllers.approveReview);
  return createApp({ "/api": router });
}
