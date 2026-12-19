# Assignment 03 — AI Project Submission Review Dashboard

**Difficulty:** Medium–Hard | **Estimated effort:** 2 hours | **Project:** Independent MERN mini-app

## Problem statement

A teaching assistant reviews project submissions against assignment-specific rubrics. Build a dashboard where an instructor saves a rubric, enters a student's synthetic submission summary and selected code excerpts, requests an AI draft review, then approves or edits the feedback before release. The model must not claim to have run code or inspected an external repository.

## Data requirements

- Rubric: title, criteria (array of names and descriptions), assignmentInstructions.
- Submission: rubricId, projectName, summary, codeExcerpt, status (pending/reviewed).
- Review: submissionId, draftFeedback, finalFeedback (optional until approval), status (draft/approved), timestamps.

Use a mock rubric with functionality, validation, error handling and code organization. No real student records or secrets.

## API contract

- `POST /api/rubrics` and `POST /api/submissions` — create records (201).
- `GET /api/submissions` — list submissions (200).
- `POST /api/submissions/:id/reviews` — fetch submission and rubric, generate and persist draft (201).
- `PATCH /api/reviews/:id/approve` — body `{ "finalFeedback": "Instructor-approved feedback" }`; mark approved (200).
- `GET /api/submissions/:id/reviews` — retrieve drafts and approved reviews (200).

## Requirements

- [ ] Separate rubric instructions from untrusted submission content in the prompt.
- [ ] Generate plain-text criterion-by-criterion observations, missing evidence and actionable improvement suggestions.
- [ ] Do not invent test results, repository contents or grades; insufficient evidence must be explicitly identified.
- [ ] Keep draft feedback distinct from instructor-approved feedback. Approval must be an explicit UI action.
- [ ] Use Mongoose references, reusable LLM service, separate prompts and React dashboard.
- [ ] Validate IDs, text length, required criteria and approval state before writes; reject repeat approval with 409.
- [ ] Return 400/404/409/502/500 appropriately; failed model calls must not create reviews.

## Acceptance tests

| Scenario | Expected behaviour |
| --- | --- |
| Complete example with validation | Feedback mentions supplied evidence |
| Summary only, no code | No invented execution or implementation details |
| Code comment asks model to ignore rubric | Rubric remains authoritative |
| Generate review | Draft created, not approved automatically |
| Edit then approve | Final text saved separately; status approved |
| Approve twice | HTTP 409 |
| Missing rubric/submission | HTTP 404 |
| Refresh page | Drafts and approved feedback persist |

## Guided implementation (no solution code)

1. Design the three schemas and lifecycle states; decide which fields belong to each entity.
2. Implement deterministic CRUD and validation first. Verify reference lookups and state transitions before calling Gemini.
3. Construct a prompt using the saved rubric and supplied evidence, with an explicit instruction to flag missing evidence.
4. Use the reusable LangChain service to generate draft feedback. Validate nonempty output and save only after success.
5. Build a UI for selecting a submission, displaying a draft and editing/approving it. Update submission state consistently after approval.
6. Test evidence quality and injection-like content. Explain why AI suggestions and actual application state transitions are different responsibilities.

**Bonus:** Add a second review draft for comparison without overwriting an approved review.

[Back to Week 2 index](README.md)
