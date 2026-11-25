import { createApp } from "../shared/http.js";
import { supportRouter } from "./01-customer-support.js";
import { interviewRouter } from "./02-interview-evaluator.js";
import { careerRouter } from "./03-career-research.js";
import { helpdeskRouter } from "./04-university-helpdesk.js";
import { expensesRouter } from "./05-expense-assistant.js";
import { shoppingRouter } from "./06-shopping-advisor.js";

export const createWeek1App = (deps) =>
  createApp({
    "/support": supportRouter(deps),
    "/interview": interviewRouter(deps),
    "/career": careerRouter(deps),
    "/helpdesk": helpdeskRouter(deps),
    "/expenses": expensesRouter(deps),
    "/shopping": shoppingRouter(deps),
  });
