# Assignment 02 — Multi-Conversation AI Chat UI

**Difficulty:** Medium | **Estimated effort:** 90 minutes | **Project:** StudyPilot extension or continuation of Assignment 01

## Problem statement

A student wants separate chats for interview preparation, React and JavaScript without the assistant mixing topics. Create a React chat interface with New Chat and the ability to switch between chats while the page is open.

## API contract

Reuse `POST /api/ai/chat` (StudyPilot) or `/api/tutor/chat` (Assignment 01). Request: `{ "conversationId": "<UUID>", "prompt": "..." }`. Response: `{ "conversationId": "<same UUID>", "response": "..." }`.

## Requirements

- [ ] Use `crypto.randomUUID()` in a lazy React state initializer or a New Chat event handler, not a fresh ID for each request.
- [ ] Keep an active conversation ID and a collection of local chat records (id, title, messages). Display a simple list of created chats.
- [ ] Each new chat receives its own ID and empty message list. Switching chats restores the corresponding local transcript.
- [ ] Send the selected ID with each API call. Display replies only in the conversation that originated the request.
- [ ] Disable sending and switching while a request is pending, or safely route asynchronous replies by the captured originating ID.
- [ ] Handle empty input, loading and failed requests; do not display a failed request as a successful assistant response.
- [ ] Use the Map-backed backend; no MongoDB or browser persistence required for this task.

## Acceptance tests

| Scenario | Expected behaviour |
| --- | --- |
| New chat A, send two messages | Same UUID in both network requests |
| New chat B | New ID and blank transcript |
| Ask a question in B that refers only to A | No A history is supplied |
| Switch back to A | A transcript restored; follow-ups use A ID |
| Attempt switch during loading | Blocked or response safely assigned to originating chat |
| Backend returns 502 | Error visible; no fabricated assistant response |
| Refresh page | Local chat list disappears; no persistence claimed |

## Guided implementation (no solution code)

1. Inspect StudyPilot's Chat.jsx, API helper and existing backend request contract.
2. Design the React state: active ID, a keyed collection of chat records, prompt, pending and error states. Derive the visible transcript from active ID.
3. Implement New Chat and selection. Use stable IDs and a first-message title instead of generating titles with an LLM.
4. Capture the originating ID before awaiting the network call. Use immutable state updates and ensure the returned text is appended to the correct transcript.
5. Test using the browser Network tab and Postman. Compare transmitted conversation IDs rather than relying solely on the visible chat.
6. Explain the difference between UI state, server RAM and the input actually sent to the LLM.

**Bonus:** Add a local-only delete/clear chat action. If you delete server history too, use the selected conversation ID and explain the difference.

[Back to Week 3 index](README.md)
