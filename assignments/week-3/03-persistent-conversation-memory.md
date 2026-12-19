# Assignment 03 — Persistent AI Conversation History

**Difficulty:** Medium–Hard | **Estimated effort:** 2 hours | **Project:** StudyPilot extension or continuation of Assignment 01

## Problem statement

Students lose access to conversations when a server restarts. Upgrade the tutor or StudyPilot from Map-based memory to MongoDB-backed storage, then expose a small history API so an existing conversation can be reopened by ID.

## Data requirements

| Collection | Fields |
| --- | --- |
| Conversation | _id (string conversation ID), title (first prompt truncated to 100 characters), createdAt, updatedAt |
| Message | _id (ObjectId), conversationId (string reference), role (user/assistant), content, timestamps |

Add a compound index on conversationId, createdAt and _id. The reference is not an automatically enforced foreign key. Use the existing MongoDB connection and synthetic test data.

## API contract

- `POST /api/ai/chat` (or `/api/tutor/chat`) — unchanged conversationId/prompt request and conversationId/response response.
- `GET /api/conversations` — return an array of `{ "id": "...", "title": "...", "updatedAt": "..." }` sorted most recently updated first.
- `GET /api/conversations/:id/messages` — return `{ "conversationId": "...", "messages": [{ "role": "user", "content": "..." }] }` in chronological order; 404 for unknown conversation.

The two GET routes are a small independent extension of today's material; they do not require a new AI concept or LLM call.

## Requirements

- [ ] Replace RAM storage with separate Mongoose Conversation and Message models.
- [ ] Fetch only matching history using asynchronous database queries; use lean objects and project/map to role and content before model invocation.
- [ ] Preserve chronological order, using _id as a deterministic tie-breaker when timestamps are equal.
- [ ] Use upsert to create metadata on the first successful turn and retain the original title.
- [ ] Store the successful user/assistant pair after generation; await database writes before returning success.
- [ ] Return 400 for invalid input, 404 for unknown conversation in retrieval endpoints, 502 for provider failures and 500 for database failures.
- [ ] Implement list and message retrieval as normal Express endpoints, with no model invocation. Use synthetic local-only data and document that IDs do not establish ownership.

## Acceptance tests

| Scenario | Expected behaviour |
| --- | --- |
| Fresh ID, successful first turn | One conversation and two message documents |
| Second turn with same ID | Same metadata, four message documents |
| Restart backend and reuse ID | Previously stored history informs response |
| Send different ID | No messages from first conversation in context |
| List conversations | Correct titles, latest activity first |
| Read existing / unknown conversation | Ordered messages / HTTP 404 |
| Provider failure | No new successful turn written |
| Database unavailable | Controlled HTTP 500; no false success |

## Guided implementation (no solution code)

1. Inspect the Map-based service. Define Conversation and Message schemas with compatible ID types and a compound index for retrieval.
2. Replace the synchronous history read with an asynchronous query. Inspect the returned documents and transform them into the model's role/content format.
3. Plan the successful-turn write: upsert metadata using insert-only title initialization, then persist both messages. Explain what happens if a write fails midway; do not claim the operation is atomic.
4. Await reads and writes in the chat controller without changing its frontend API contract. Keep provider errors distinct from database errors.
5. Add GET routes backed by database queries. Validate IDs and return only the fields needed by the client. Test using Postman.
6. Restart the server and repeat a follow-up using the exact ID. Inspect database counts and verify a separate conversation remains isolated.
7. Replace or separate old Map-only tests; document remaining concurrency, authorization and unbounded-history limitations.

**Bonus:** Connect the history GET routes to Assignment 02's React chat list so chats reopen after browser refresh. No RAG, embeddings, summarization, MCP or token-window implementation is required.

[Back to Week 3 index](README.md)
