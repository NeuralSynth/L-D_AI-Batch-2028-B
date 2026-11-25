import { Router } from "express";
import { createAgent, tool } from "langchain";
import * as z from "zod";
import { logTools, runAgent } from "../shared/agent.js";
import { requireText } from "../shared/http.js";

// Starter data from the assignment: one simulated month, in INR.
export const starterExpenses = [
  { id: 1, category: "food", amount: 450 },
  { id: 2, category: "travel", amount: 1200 },
  { id: 3, category: "shopping", amount: 2500 },
  { id: 4, category: "food", amount: 800 },
  { id: 5, category: "entertainment", amount: 1500 },
  { id: 6, category: "travel", amount: 600 },
  { id: 7, category: "food", amount: 950 },
  { id: 8, category: "shopping", amount: 3000 },
  { id: 9, category: "utilities", amount: 1800 },
  { id: 10, category: "entertainment", amount: 700 },
];
export const monthlyBudget = 20000;

const normalize = (category) => category.trim().toLowerCase();

export const getTotal = (expenses) =>
  expenses.reduce((total, expense) => total + expense.amount, 0);

export function getBreakdown(expenses) {
  const totals = {};
  for (const { category, amount } of expenses) {
    totals[category] = (totals[category] ?? 0) + amount;
  }
  return Object.entries(totals)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function getCategoryTotal(expenses, category) {
  const breakdown = getBreakdown(expenses);
  return (
    breakdown.find((entry) => entry.category === normalize(category)) ?? {
      error: `No recorded expenses for category "${category}"`,
      recordedCategories: breakdown.map((entry) => entry.category),
    }
  );
}

export function getBudgetStatus(expenses, budget, proposedAmount) {
  const totalSpent = getTotal(expenses);
  const remaining = budget - totalSpent;
  const status = { budget, totalSpent, remaining };
  if (proposedAmount === undefined) return status;
  return {
    ...status,
    proposedAmount,
    withinBudget: proposedAmount <= remaining,
    exceedsBudgetBy: Math.max(0, proposedAmount - remaining),
  };
}

const inInr = (data) => JSON.stringify({ currency: "INR", ...data });

function createTools(expenses) {
  const readTools = [
    tool(() => inInr({ total: getTotal(expenses) }), {
      name: "get_total_expenses",
      description: "Total amount spent this month.",
      schema: z.object({}),
    }),
    tool(({ category }) => inInr(getCategoryTotal(expenses, category)), {
      name: "get_category_expenses",
      description: "Amount spent in one category, or a not-found result.",
      schema: z.object({
        category: z.string().describe("Expense category, such as food or travel"),
      }),
    }),
    tool(() => inInr({ breakdown: getBreakdown(expenses) }), {
      name: "get_expense_breakdown",
      description:
        "Spending grouped by category, highest first. Use for comparisons and saving suggestions.",
      schema: z.object({}),
    }),
    tool(
      ({ proposedAmount }) =>
        inInr(getBudgetStatus(expenses, monthlyBudget, proposedAmount)),
      {
        name: "get_budget_status",
        description:
          "Monthly budget, total spent and remaining balance. Pass proposedAmount to check whether a further purchase fits.",
        schema: z.object({
          proposedAmount: z.number().min(0).optional().describe("Possible extra spend in INR"),
        }),
      },
    ),
  ];

  const addExpense = tool(
    ({ category, amount }) => {
      const expense = { id: expenses.length + 1, category: normalize(category), amount };
      expenses.push(expense);
      return inInr({ added: expense });
    },
    {
      name: "add_expense",
      description: "Record one new expense, only when the user asks for it to be recorded.",
      schema: z.object({
        category: z.string().trim().min(1),
        amount: z.number().min(0.01).describe("Positive amount in INR"),
      }),
    },
  );
  return { readTools, addExpense };
}

const SYSTEM_PROMPT = `
You are a personal expense assistant. All amounts are in INR and cover one month.

- Get every figure from the tools. Never calculate or estimate amounts yourself.
- For "can I spend X more?", call get_budget_status with proposedAmount.
- Call several tools when a question has several parts.
- If a category has no records, say so. Do not report it as zero spending.
- Keep facts apart from advice, and base saving suggestions on the actual breakdown.
- If the user asks to record an expense and you have no add_expense tool, explain that the request must be sent with "authorizeWrite": true. Never claim it was recorded.
- Reply in clear, brief natural language.`;

export function expensesRouter({ llm }) {
  // Kept in memory, so added expenses are lost on restart.
  const { readTools, addExpense } = createTools(structuredClone(starterExpenses));
  const createExpenseAgent = (tools) =>
    createAgent({ model: llm, tools, systemPrompt: SYSTEM_PROMPT, middleware: [logTools] });
  const readAgent = createExpenseAgent(readTools);
  const writeAgent = createExpenseAgent([...readTools, addExpense]);
  const router = Router();

  router.post("/chat", async (req, res) => {
    const { prompt } = requireText(req.body, ["prompt"]);
    // The permission check is here, not in the prompt: without the flag the
    // agent does not have a tool that can write.
    const agent = req.body.authorizeWrite === true ? writeAgent : readAgent;
    res.json({ response: await runAgent(agent, prompt) });
  });

  return router;
}
