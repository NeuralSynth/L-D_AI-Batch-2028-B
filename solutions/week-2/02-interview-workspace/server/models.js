import mongoose from "mongoose";

const { Schema } = mongoose;
const profileId = { type: Schema.Types.ObjectId, ref: "InterviewProfile", required: true, index: true };

export const EXPERIENCE_LEVELS = ["Beginner", "Intermediate", "Advanced"];

export const InterviewProfile = mongoose.model(
  "InterviewProfile",
  new Schema(
    {
      role: { type: String, required: true, trim: true, maxlength: 120 },
      experienceLevel: { type: String, enum: EXPERIENCE_LEVELS, required: true },
      topics: {
        type: [String],
        validate: { validator: (topics) => topics.length > 0, message: "At least one topic is required" },
      },
    },
    { timestamps: true },
  ),
);

export const PracticeSet = mongoose.model(
  "PracticeSet",
  new Schema(
    { profileId, questionsText: { type: String, required: true } },
    { timestamps: { createdAt: true, updatedAt: false } },
  ),
);

export const AnswerReview = mongoose.model(
  "AnswerReview",
  new Schema(
    {
      profileId,
      question: { type: String, required: true, maxlength: 2000 },
      answer: { type: String, required: true, maxlength: 10000 },
      rubric: { type: String, required: true },
      feedback: { type: String, required: true },
    },
    { timestamps: { createdAt: true, updatedAt: false } },
  ),
);
