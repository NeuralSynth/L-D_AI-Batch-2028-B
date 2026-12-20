import { Router } from "express";
import { createApp } from "../../../shared/http.js";
import { createControllers } from "./controllers.js";
import { createInterviewService } from "./service.js";

export function createInterviewApp(llm) {
  const controllers = createControllers(createInterviewService(llm));
  const router = Router();
  router.route("/profiles").get(controllers.listProfiles).post(controllers.createProfile);
  router.get("/profiles/:id/reviews", controllers.listReviews);
  router.post("/practice/generate", controllers.generatePractice);
  router.post("/practice/review", controllers.reviewAnswer);
  return createApp({ "/api": router });
}
