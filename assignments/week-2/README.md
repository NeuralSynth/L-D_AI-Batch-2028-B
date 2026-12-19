# AI Engineering — Week 2 Assignments

> Three progressive practical assignments based on Class 3: integrating AI into real MERN applications.

## Assignment roadmap

| # | Assignment | Difficulty | Primary concept |
| --- | --- | --- | --- |
| 01 | [Personalized AI Study Plan Generator](01-personalized-study-plan.md) | Medium | Dynamic prompts, AI preview and MongoDB persistence |
| 02 | [AI Interview Preparation Workspace](02-ai-interview-preparation.md) | Medium | Multiple AI services, saved context and feedback |
| 03 | [AI Project Submission Review Dashboard](03-ai-project-reviewer.md) | Medium–Hard | Rubric-grounded generation and human approval |

## Common implementation rules

- JavaScript, React, Node/Express, Mongoose, MongoDB and the LangChain Gemini integration used in class. Reuse StudyPilot where indicated; independent mini-apps can use the same architecture.
- Keep model configuration, system prompts, services, controllers and models separate. Use environment variables and .env.example; do not commit credentials.
- Validate deterministic business rules before calling the model. Use real database records as context; don't hardcode AI output.
- Plain-text model responses are sufficient. Structured-output APIs, memory, RAG, MCP and advanced agents are not prerequisites.
- Examples are illustrative. Grade factual grounding and observable application behaviour, not identical generated text.
- Use local synthetic data; no public unauthenticated deployment or genuine student submissions.

## Submission checklist

- [ ] Maintain a separate folder or clearly labeled extension per assignment in your existing submission repository.
- [ ] Source code, package manifests, .gitignore, .env.example and setup README with API contracts.
- [ ] At least five tested scenarios per assignment, including negative cases, with screenshots or sanitized request/response evidence.
- [ ] Evidence of model invocation and MongoDB persistence; no real secrets or private data.
- [ ] Brief explanation of what the model does versus what JavaScript/database logic enforces.

## Evaluation rubric (100 marks per assignment)

| Criterion | Marks |
| --- | ---: |
| Core MERN functionality and persistence | 30 |
| AI integration and prompt design | 25 |
| Grounding and functional correctness | 20 |
| Validation and failure handling | 15 |
| Code organization, tests and documentation | 10 |
| **Total** | **100** |

Guides provide milestones and hints, not complete solutions. Bonus challenges are optional.

[Back to all weeks](../README.md)
