import { httpError } from "./httpError.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_PLAN_DAYS = 30;

const utcDay = (date) => Math.floor(new Date(date).getTime() / DAY_MS);

// UTC calendar days from today to the deadline, counting both.
export function countPlanDays(deadline, now = new Date()) {
  const days = utcDay(deadline) - utcDay(now) + 1;
  if (days < 1) throw httpError(400, "Study goal deadline has already passed");
  if (days > MAX_PLAN_DAYS) {
    throw httpError(400, `AI plans currently support up to ${MAX_PLAN_DAYS} days`);
  }
  return days;
}
