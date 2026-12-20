import mongoose from "mongoose";
import { HttpError } from "./http.js";

export function requireId(id, label) {
  if (typeof id !== "string" || !/^[a-f\d]{24}$/i.test(id)) {
    throw new HttpError(400, `A valid ${label} ID is required`);
  }
  return id;
}

export async function findOr404(Model, id, label) {
  const document = await Model.findById(requireId(id, label));
  if (!document) throw new HttpError(404, `${label} not found`);
  return document;
}

export async function connectDB() {
  if (!process.env.MONGO_URI) throw new Error("Missing MONGO_URI in .env");
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected:", mongoose.connection.name);
}
