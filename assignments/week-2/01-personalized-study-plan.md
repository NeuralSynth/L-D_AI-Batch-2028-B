# Assignment 01 — Personalized AI Study Plan Generator

**Difficulty:** Medium | **Estimated effort:** 60–90 minutes | **Project:** StudyPilot extension

## Problem statement

A learner has a saved study goal but needs a realistic day-wise plan that respects the deadline, available study hours and proficiency. Extend StudyPilot's existing AI plan generator so that students can preview a personalized plan, save it only when satisfied, and regenerate it after their goal changes.

## Starter data

Use existing StudyGoal and StudyPlan models. Seed a React goal with topics Hooks, Routing and Redux; deadline four calendar days after today; hoursPerDay 1.5; proficiency Beginner. Use synthetic data only.

## API contract

`POST /api/plans/preview`
```json
{ "goalId": "<existing MongoDB goal ID>" }
```
HTTP 200: `{ "goalId": "...", "days": 5, "availableHours": 7.5, "goalVersion": "<goal updatedAt ISO string>", "generatedPlan": "Day 1: ..." }`. The example assumes today and the deadline are both included. Preview must not create a database record.

`POST /api/plans/confirm`
```json
{ "goalId": "<existing MongoDB goal ID>", "goalVersion": "<version from preview>", "generatedPlan": "<preview text approved by student>" }
```
HTTP 201: saved StudyPlan with `source: "ai"`, matching goalId and generatedPlan. This is a student-approved editable draft; do not imply the submitted text is independently verified model output. Reject blank text or text over the existing model limit of 50,000 characters.

## Requirements

- [ ] Reuse the existing LangChain model and separate planner prompt/service.
- [ ] Fetch goal details from MongoDB, never trust client-supplied hours or deadline.
- [ ] Calculate inclusive UTC calendar days in JavaScript; reject past deadlines and plans over 30 days.
- [ ] Provide topics, proficiency, deadline and daily/total study time as prompt context.
- [ ] Ask for a day-wise plain-text plan with practice and revision; respect the actual time budget.
- [ ] Add preview and confirm controls to the existing Plans page (or a dedicated page). Preview and regenerate must not save a plan.
- [ ] Revalidate the goal and date on confirmation; if the goal was edited after preview, require a fresh preview (e.g. compare goal updatedAt supplied with the preview).
- [ ] Return 400 for malformed input, 404 for missing goals, 409 for stale previews, 502 for model failures/empty output, and 500 for database errors.

## Acceptance tests

| Scenario | Expected behaviour |
| --- | --- |
| Goal four days after today, 1.5 hours/day | 5 inclusive days; 7.5-hour budget |
| Deadline today | One-day plan |
| Past deadline or over 30 days | HTTP 400; no model invocation |
| Preview and regenerate | No new StudyPlan documents |
| Confirm preview | One saved plan with correct goalId |
| Goal edited after preview | HTTP 409; request a new preview |
| Invalid ID / unknown ID | HTTP 400 / 404 |
| Empty model answer | HTTP 502; no saved plan |

## Guided implementation (no solution code)

1. Inspect the current generatePlan controller, GoalPrompt and planner service. Identify the point where generation and database persistence are coupled.
2. Extract reusable deterministic validation and calendar-day calculations. Test dates independently of Gemini.
3. Build a preview endpoint that fetches the goal and invokes the existing planner without writing to MongoDB. Return the goal's updatedAt as an additional version field.
4. Add a confirm endpoint that validates the approved draft, checks the supplied goal version against the database and creates the plan. Do not call Gemini again to save an approved draft.
5. Implement loading, error, preview and confirmation states in React. Reset stale previews when the selected goal changes.
6. Inspect the database before and after preview/confirm. Explain why a prompt instruction alone cannot enforce a hard application constraint. Manually check that generated time allocations are reasonable; do not grade identical wording.

**Bonus:** Prevent accidental duplicate confirmation using a preview identifier or idempotency key.

[Back to Week 2 index](README.md)
