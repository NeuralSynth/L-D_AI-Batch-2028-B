import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, beforeEach, test } from "node:test";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";

process.env.GEMINI_API_KEY ||= "unused-in-tests";
const { default: app } = await import("../app.js");
const { llm } = await import("../services/llm.service.js");
const { countPlanDays } = await import("../services/planDays.js");
const { default: StudyGoal } = await import("../models/StudyGoal.js");
const { default: StudyPlan } = await import("../models/StudyPlan.js");
const { default: Conversation } = await import("../models/Conversation.js");
const { default: Message } = await import("../models/Message.js");

const UNKNOWN_ID = "0".repeat(24);
let mongo, server, calls, reply;

// A throwaway database: tests never read MONGO_URI.
before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  server = app.listen(0);
  await once(server, "listening");
});
after(async () => {
  server.close();
  await mongoose.disconnect();
  await mongo.stop();
});
beforeEach(async () => {
  for (const Model of [StudyGoal, StudyPlan, Conversation, Message]) await Model.deleteMany();
  await StudyPlan.init(); // waits for the unique previewId index
  calls = [];
  reply = async () => "Day 1: Hooks";
  llm.invoke = async (messages) => {
    calls.push(messages);
    return { text: await reply() };
  };
});
const failing = async () => { throw new Error("down"); };

async function request(method, path, body) {
  const res = await fetch(`http://localhost:${server.address().port}/api${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
}

const daysFromNow = (days) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
const addGoal = (deadline = daysFromNow(4)) =>
  StudyGoal.create({ subject: "React", topics: ["Hooks", "Routing", "Redux"], deadline, hoursPerDay: 1.5 });
const preview = (goal) => request("POST", "/plans/preview", { goalId: goal.id });

test("plan days are inclusive UTC calendar days", () => {
  const now = new Date("2026-03-01T23:59:00Z");
  assert.equal(countPlanDays("2026-03-05", now), 5);
  assert.equal(countPlanDays("2026-03-01", now), 1);
  assert.equal(countPlanDays("2026-03-30", now), 30);
  assert.throws(() => countPlanDays("2026-03-31", now), { status: 400 });
  assert.throws(() => countPlanDays("2026-02-28", now), { status: 400 });
});

test("preview uses the saved goal and stores nothing", async () => {
  const goal = await addGoal();
  const { status, body } = await preview(goal);
  assert.equal(status, 200);
  assert.equal(body.days, 5);
  assert.equal(body.availableHours, 7.5);
  assert.equal(body.goalVersion, goal.updatedAt.toISOString());
  assert.equal(body.generatedPlan, "Day 1: Hooks");
  assert.match(calls[0][1].content, /Hooks, Routing, Redux[^]*Total Available Hours: 7.5/);
  await preview(goal);
  assert.equal(await StudyPlan.countDocuments(), 0);
});

test("unusable goals are rejected without a model call", async () => {
  const cases = [["not-an-id", 400], [{ $ne: null }, 400], [undefined, 400], [UNKNOWN_ID, 404]];
  for (const deadline of [daysFromNow(-1), daysFromNow(30)]) cases.push([(await addGoal(deadline)).id, 400]);
  for (const [goalId, status] of cases) {
    assert.equal((await request("POST", "/plans/preview", { goalId })).status, status);
  }
  assert.equal(calls.length, 0);
});

test("confirm saves the approved text once, without calling the model", async () => {
  const goal = await addGoal();
  const draft = (await preview(goal)).body;
  const approved = { ...draft, generatedPlan: "Edited by student" };
  const results = await Promise.all([
    request("POST", "/plans/confirm", approved),
    request("POST", "/plans/confirm", approved),
  ]);
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 201]);
  assert.equal(results[0].body._id, results[1].body._id);
  const plans = await StudyPlan.find();
  assert.equal(plans.length, 1);
  assert.equal(plans[0].source, "ai");
  assert.equal(plans[0].generatedPlan, "Edited by student");
  assert.equal(String(plans[0].goalId), goal.id);
  assert.equal(calls.length, 1);
});

test("confirm rejects stale, blank and oversized drafts", async () => {
  const goal = await addGoal();
  const { goalVersion } = (await preview(goal)).body;
  const confirm = (extra) =>
    request("POST", "/plans/confirm", { goalId: goal.id, goalVersion, generatedPlan: "ok", ...extra });
  assert.equal((await confirm({ generatedPlan: "  " })).status, 400);
  assert.equal((await confirm({ generatedPlan: "x".repeat(50001) })).status, 400);
  assert.equal((await confirm({ goalVersion: undefined })).status, 400);
  assert.equal((await confirm({ goalId: UNKNOWN_ID })).status, 404);

  await request("PATCH", `/goals/${goal.id}`, { hoursPerDay: 3 });
  assert.equal((await confirm()).status, 409);
  assert.equal(await StudyPlan.countDocuments(), 0);

  // The contract without a previewId, and more than one such plan.
  const fresh = (await preview(goal)).body.goalVersion;
  assert.equal((await confirm({ goalVersion: fresh })).status, 201);
  assert.equal((await confirm({ goalVersion: fresh, generatedPlan: "य".repeat(50000) })).status, 201);
});

test("model failure or empty output is 502 and saves no plan", async () => {
  const goal = await addGoal();
  for (reply of [failing, async () => " "]) {
    assert.equal((await preview(goal)).status, 502);
    assert.equal((await request("POST", "/plans/generate", { goalId: goal.id })).status, 502);
  }
  assert.equal(await StudyPlan.countDocuments(), 0);
});

const chat = (conversationId, prompt) => request("POST", "/ai/chat", { conversationId, prompt });

test("chat stores turns and sends only the matching history", async () => {
  const long = "x".repeat(150);
  await chat("a", long);
  await chat("b", "about b");
  assert.deepEqual((await chat("a", "second")).body, { conversationId: "a", response: "Day 1: Hooks" });
  assert.deepEqual(calls[2].slice(1), [
    { role: "user", content: long },
    { role: "assistant", content: "Day 1: Hooks" },
    { role: "user", content: "second" },
  ]);
  assert.equal(await Conversation.countDocuments(), 2);
  assert.equal(await Message.countDocuments({ conversationId: "a" }), 4);

  const list = (await request("GET", "/conversations")).body;
  assert.deepEqual(list.map((c) => c.id), ["a", "b"]);
  assert.deepEqual(Object.keys(list[0]).sort(), ["id", "title", "updatedAt"]);
  assert.equal(list[0].title, "x".repeat(100));

  const history = await request("GET", "/conversations/a/messages");
  assert.equal(history.body.conversationId, "a");
  assert.deepEqual(history.body.messages.map((m) => m.role), ["user", "assistant", "user", "assistant"]);
  assert.deepEqual(Object.keys(history.body.messages[0]).sort(), ["content", "role"]);
  assert.equal(calls.length, 3);
});

test("chat and history reject invalid or unknown IDs", async () => {
  assert.equal((await chat("a b", "x")).status, 400);
  assert.equal((await chat("a", " ")).status, 400);
  assert.equal((await request("GET", "/conversations/a%20b/messages")).status, 400);
  assert.equal((await request("GET", "/conversations/nope/messages")).status, 404);
});

test("a failed model call stores no turn", async () => {
  reply = failing;
  assert.equal((await chat("a", "x")).status, 502);
  assert.equal(await Conversation.countDocuments(), 0);
  assert.equal(await Message.countDocuments(), 0);
});

test("database failures are 500, never a false success", async (t) => {
  t.mock.method(Message, "insertMany", failing);
  assert.equal((await chat("a", "x")).status, 500);
  t.mock.method(Message, "find", () => { throw new Error("down"); });
  assert.equal((await chat("a", "x")).status, 500);
  t.mock.method(Conversation, "find", () => { throw new Error("down"); });
  assert.equal((await request("GET", "/conversations")).status, 500);
});
