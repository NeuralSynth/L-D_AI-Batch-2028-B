import mongoose from "mongoose";

const { Schema } = mongoose;
const text = (maxlength) => ({ type: String, required: true, trim: true, maxlength });

export const Rubric = mongoose.model(
  "Rubric",
  new Schema(
    {
      title: text(200),
      criteria: {
        type: [new Schema({ name: text(100), description: text(1000) }, { _id: false })],
        validate: { validator: (criteria) => criteria.length > 0, message: "At least one criterion is required" },
      },
      assignmentInstructions: text(5000),
    },
    { timestamps: true },
  ),
);

export const Submission = mongoose.model(
  "Submission",
  new Schema(
    {
      rubricId: { type: Schema.Types.ObjectId, ref: "Rubric", required: true },
      projectName: text(200),
      summary: text(5000),
      // Optional: a submission may have a summary and no code.
      codeExcerpt: { type: String, default: "", maxlength: 20000 },
      status: { type: String, enum: ["pending", "reviewed"], default: "pending" },
    },
    { timestamps: true },
  ),
);

export const Review = mongoose.model(
  "Review",
  new Schema(
    {
      submissionId: { type: Schema.Types.ObjectId, ref: "Submission", required: true, index: true },
      draftFeedback: { type: String, required: true },
      finalFeedback: { type: String, trim: true, maxlength: 50000 },
      status: { type: String, enum: ["draft", "approved"], default: "draft" },
    },
    { timestamps: true },
  ),
);
