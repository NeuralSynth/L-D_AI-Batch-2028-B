import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";
try {
  await connectDB();
  app.listen(process.env.PORT || 8006, () =>
    console.log("API listening on", process.env.PORT || 8006),
  );
} catch (err) {
  console.error("Database startup failed:", err.name);
  process.exit(1);
}
