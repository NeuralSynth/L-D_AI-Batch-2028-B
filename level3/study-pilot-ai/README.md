# StudyPilot AI

A single-user classroom MERN study planner. React + Vite, Express, Mongoose and MongoDB Atlas. Study plans and chat use Gemini through LangChain.

## Run locally (Node 20+)
1. In MongoDB Atlas, create a cluster and database user, allow your current IP, and copy the driver connection URI.
2. In server, copy .env.example to .env and set MONGO_URI and GEMINI_API_KEY.
3. Terminal 1: cd server, npm install, npm run dev.
4. Terminal 2: cd client, npm install, npm run dev.
5. Open http://localhost:5173. Vite proxies /api to port 8006. If you change ports, update the proxy and CLIENT_ORIGIN.

Never commit .env. No authentication is implemented: run locally with your own database, not as a shared public deployment.

## Working features
- Dashboard counts, progress and upcoming deadlines
- Create, edit, complete, reopen and delete study goals
- Create, read, edit and delete manual plans; mark individual tasks complete
- Goals with associated plans cannot be deleted until plans are removed
- Assistant interface with loading and error states

## API
GET/POST /api/goals; PATCH/DELETE /api/goals/:id
GET/POST /api/plans; GET/PATCH/DELETE /api/plans/:id
POST /api/plans/preview (body: goalId) — AI draft, nothing saved
POST /api/plans/confirm (body: goalId, goalVersion, generatedPlan, optional previewId) — saves the approved draft
POST /api/plans/generate (body: goalId) — Class 3 version, generates and saves in one step
POST /api/ai/chat (body: conversationId, prompt)
GET /api/conversations — id, title, updatedAt; latest activity first
GET /api/conversations/:id/messages — role and content, oldest first

Errors: 400 invalid input, 404 missing record, 409 goal changed since the preview, 502 model failure, 500 database failure.

## Tests
In server: npm test. No key or database is needed; the first run downloads a throwaway MongoDB (about 900 MB).

## Week 2, assignment 01: plan preview
The model only writes the plan text. JavaScript counts the days, enforces the 30-day limit and reads hours and deadline from MongoDB, because a prompt can ask for a limit but cannot enforce it. The student may edit the draft, so a saved plan with source ai is student-approved text, not verified model output. Sending the same previewId twice saves one plan.

## Week 3, assignment 03: persistent history
Each chat request loads that conversation's messages (createdAt, then _id), maps them to role and content, and sends system prompt + history + new prompt to the model. The database gives the model no memory by itself. A turn is written only after a successful answer.

Limits:
- The conversation and its messages are separate writes, not a transaction. If the second fails, the client gets a 500 and the turn is missing.
- IDs do not establish ownership. The history routes return 403 when NODE_ENV is production.
- Simultaneous turns in one conversation do not see each other, and history is never trimmed.

## Manual smoke test
Start both servers; create a goal with two topics, create a manual plan with two tasks, mark one done and refresh; verify progress persists. Edit the goal and plan. Verify deleting a referenced goal returns 409. Delete the plan, then the goal. Verify the two AI buttons show their explicit 501 TODO messages.
