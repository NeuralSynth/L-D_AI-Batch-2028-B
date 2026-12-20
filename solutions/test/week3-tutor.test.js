import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { createTutorApp } from "../week-3/01-memory-tutor/app.js";
import { createArrayMemory, createMapMemory } from "../week-3/01-memory-tutor/memory.js";
import { serve } from "./helpers.js";

let seen, reply, request;
const llm = {
  async invoke(messages) {
    seen = messages.slice(1).map((m) => m.content);
    return { text: await reply() };
  },
};
const chat = (conversationId, prompt) =>
  request("POST", "/api/tutor/chat", { conversationId, prompt });

beforeEach(async () => {
  reply = async () => "ok";
  request = await serve(createTutorApp(llm, createMapMemory()));
});

test("follow-ups see only their own conversation, in order, prompt once", async () => {
  assert.deepEqual((await chat("a", " JavaScript ")).body, { conversationId: "a", response: "ok" });
  await chat("b", "Python");
  await chat("a", "Which?");
  assert.deepEqual(seen, ["JavaScript", "ok", "Which?"]);
  await chat("b", "Which?");
  assert.deepEqual(seen, ["Python", "ok", "Which?"]);
});

test("clearing one conversation leaves the others", async () => {
  await chat("a", "one");
  await chat("b", "two");
  assert.equal((await request("DELETE", "/api/tutor/conversations/a")).status, 204);
  await chat("a", "again");
  assert.deepEqual(seen, ["again"]);
  await chat("b", "again");
  assert.deepEqual(seen, ["two", "ok", "again"]);
});

test("failed and empty answers are 502 and leave history unchanged", async () => {
  await chat("a", "one");
  reply = async () => { throw new Error("down"); };
  assert.equal((await chat("a", "lost")).status, 502);
  reply = async () => " ";
  assert.equal((await chat("a", "lost")).status, 502);
  reply = async () => "ok";
  await chat("a", "two");
  assert.deepEqual(seen, ["one", "ok", "two"]);
});

test("invalid input is 400 and never reaches the model", async () => {
  seen = null;
  for (const [id, prompt] of [[undefined, "x"], ["a b", "x"], ["x".repeat(101), "x"], [5, "x"], ["a", " "], ["a"]]) {
    assert.equal((await chat(id, prompt)).status, 400);
  }
  assert.equal((await request("DELETE", "/api/tutor/conversations/a%20b")).status, 400);
  assert.equal(seen, null);
});

test("memory: callers cannot change stored history, and unseen IDs are empty", () => {
  const memory = createMapMemory();
  memory.saveTurn("a", "q", "r");
  memory.getHistory("a").push("junk");
  assert.equal(memory.getHistory("a").length, 2);
  assert.deepEqual(memory.getHistory("new"), []);
});

test("the array stage leaks between chats, which is why it was replaced", () => {
  const memory = createArrayMemory();
  memory.saveTurn("a", "private to a", "ok");
  assert.equal(memory.getHistory("b")[0].content, "private to a");
});
