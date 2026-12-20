# Assignment solutions

| Assignment | Code |
| --- | --- |
| Week 1, 01-06 | `week-1/01-customer-support.js` to `week-1/06-shopping-advisor.js` |
| Week 2, 01 Study plan generator | extends `../level3/study-pilot-ai` |
| Week 2, 02 Interview workspace | `week-2/02-interview-workspace` |
| Week 2, 03 Project reviewer | `week-2/03-project-reviewer` |
| Week 3, 01 Memory-enabled tutor | `week-3/01-memory-tutor` |
| Week 3, 02 Multi-chat UI | `week-3/02-multi-chat` (uses the week 3, 01 server) |
| Week 3, 03 Persistent history | extends `../level3/study-pilot-ai` |

`shared/` holds the model client, validation, error handling and small UI helpers.

## Setup

Needs Node 20.19+ or 22.12+.

1. `npm install`
2. Copy `.env.example` to `.env` and fill it in. The week 1 server starts with a placeholder Tavily key, but assignments 03 and 06 need a real one to search. Only week 2 needs MongoDB.
3. Run one server at a time, because they share `PORT`. For apps with a UI, use a second terminal and open http://localhost:5173.

| App | Server | UI |
| --- | --- | --- |
| Week 1, all six | `npm run week1` | none, see `week-1/requests.http` |
| Interview workspace | `npm run interview` | `npm run interview:ui` |
| Project reviewer | `npm run reviewer` | `npm run reviewer:ui` |
| Tutor and multi-chat | `npm run tutor` | `npm run chat:ui` |

`npm test` needs no keys. It uses scripted models and a throwaway MongoDB, which is downloaded on the first run (about 900 MB).

All apps are for local use with synthetic data. None has a login.

## API

Errors are `{ "error": "..." }`: 400 invalid input, 404 missing record, 409 conflict, 502 model failure or empty answer, 500 database failure.

### Week 1

Each returns `{ "response": "..." }`.

| Endpoint | Body |
| --- | --- |
| `POST /support/reply` | `customerName`, `complaint`, `tone` (professional, friendly, apologetic) |
| `POST /interview/evaluate` | `topic`, `difficulty`, `question`, `candidateAnswer`, optional `referenceAnswer` |
| `POST /career/analyze` | `targetRole`, `currentSkills[]`, `experienceLevel`, `location`, optional `weeksAvailable` (1-26) |
| `POST /helpdesk/chat` | `prompt` |
| `POST /expenses/chat` | `prompt`, optional `authorizeWrite: true` |
| `POST /shopping/chat` | `prompt` |

- The terminal logs each executed tool as `[tool] name {input}`.
- Totals, filters, stock and budgets are calculated in JavaScript. The model chooses tools and words the answer.
- A URL that no tool returned is removed from agent answers. This proves the link was retrieved, not that the page supports the claim.
- `add_expense` is given to the agent only when the request has `authorizeWrite: true`. Added expenses reset on restart.

### Week 2, 02 Interview workspace

| Endpoint | Body |
| --- | --- |
| `POST /api/profiles` | `role`, `experienceLevel`, `topics[]` |
| `GET /api/profiles` | |
| `POST /api/practice/generate` | `profileId`, `questionCount` (1-10) |
| `POST /api/practice/review` | `profileId`, `question`, `answer`, optional `rubric` (conceptual, coding) |
| `GET /api/profiles/:id/reviews` | |

The model writes questions and feedback. JavaScript and MongoDB enforce the count, valid profiles and what gets saved. Saving a review is not conversation memory: earlier reviews are never sent back to the model.

### Week 2, 03 Project reviewer

| Endpoint | Body |
| --- | --- |
| `POST /api/rubrics` | `title`, `assignmentInstructions`, `criteria[]` of `{ name, description }` |
| `GET /api/rubrics` | added for the UI's rubric list |
| `POST /api/submissions` | `rubricId`, `projectName`, `summary`, optional `codeExcerpt` |
| `GET /api/submissions` | |
| `POST /api/submissions/:id/reviews` | none, creates an AI draft |
| `GET /api/submissions/:id/reviews` | |
| `PATCH /api/reviews/:id/approve` | `finalFeedback` |

The model only suggests text. Approval is a database transition that only the instructor's request can trigger, and it succeeds once per review. The draft and the final feedback are stored separately.

### Week 3, 01 Tutor

| Endpoint | Body |
| --- | --- |
| `POST /api/tutor/chat` | `conversationId`, `prompt` |
| `DELETE /api/tutor/conversations/:id` | returns 204 |

`memory.js` keeps all three milestones. Run an earlier one by setting `MEMORY=stateless` or `MEMORY=array`. `npm run tutor:trace` prints what the model receives at each stage, without an API key:

- **stateless:** only the current message, so follow-ups fail.
- **array:** everyone's messages, so chat B sees chat A.
- **map:** only the matching conversation.

Limits:

- An ID separates histories but proves nothing about who is asking. Anyone who knows an ID can use it.
- Histories live in RAM, so a restart erases them.
- Histories are never trimmed, so model input keeps growing.
- Two simultaneous messages in one conversation do not see each other.

### Week 3, 02 Multi-chat UI

- **UI state:** the transcripts in the browser tab. A refresh clears them.
- **Server RAM:** the history kept per conversation ID. A browser refresh does not clear it, but a restart does.
- **Model input:** the system prompt, that ID's history and the new message. The browser sends only the ID and the message.

A reply goes to the chat that asked, even after switching. A failed message returns to the input box, because the server did not store it. Delete removes both the local transcript and the server's history.
