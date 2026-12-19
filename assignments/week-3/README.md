# AI Engineering — Week 3 Assignments

> Three progressive practical assignments based on Class 4 (9 December 2026): conversation memory from scratch, session isolation and MongoDB persistence.

## Assignment roadmap

| # | Assignment | Difficulty | Primary concept |
| --- | --- | --- | --- |
| 01 | [Memory-Enabled Coding Tutor](01-memory-enabled-tutor.md) | Easy–Medium | Stateless vs stateful application, Array, Map |
| 02 | [Multi-Conversation AI Chat UI](02-multi-chat-frontend.md) | Medium | UUID, React chat state and conversation switching |
| 03 | [Persistent AI Conversation History](03-persistent-conversation-memory.md) | Medium–Hard | MongoDB conversation/message models, upsert, history retrieval |

Assignments can be completed as successive extensions of one mini-project or of StudyPilot. Preserve clearly labeled milestones (folders, commits or tags) so the earlier Array/Map and later database implementations can be evaluated independently.

## Common implementation rules

- Use plain JavaScript, Express, the existing LangChain Gemini model, React and Mongoose as appropriate. Implement memory yourself; no memory abstraction library required.
- The application must explicitly include previous user and assistant messages in model requests. Persisted data alone does not give the LLM memory.
- Keep the system prompt separate from historical messages; use the current question exactly once in each invocation.
- Validate prompt and ID (1–100 letters, digits, hyphens or underscores). No secrets, real private conversations or sensitive logs.
- Use synthetic data and a local, single-user classroom app. IDs partition history but are not authentication or authorization. Document concurrency and persistence limitations.
- History switching and retrieval APIs are guided extensions. Sliding-window memory, summarization, database-goal context, RAG, embeddings and MCP are reserved for future classes and are not required.

## Submission checklist

- [ ] Use your existing course submission repository with clearly labeled Week 3 milestones.
- [ ] Include code, package manifests, .env.example, .gitignore and a README with run instructions and API contracts.
- [ ] Show stateless vs memory-enabled behaviour, at least two conversation IDs, New Chat, and restart persistence (where applicable).
- [ ] Provide at least five test cases per assignment with sanitized Postman/browser evidence, including invalid input and failed responses.
- [ ] For Assignment 03, show synthetic database records and explain how history is retrieved and transformed into model messages.
- [ ] Explain remaining limits: RAM lifetime, authorization, concurrent turns, and growing context.

## Evaluation rubric (100 marks per assignment)

| Criterion | Marks |
| --- | ---: |
| Required features and correct history selection | 30 |
| Memory implementation and LLM context assembly | 25 |
| Isolation and persistence/state behaviour (as applicable) | 20 |
| Validation, failure handling and safe test data | 15 |
| Tests, code quality and documentation | 10 |
| **Total** | **100** |

Evaluate using observable behaviour and request/database evidence, not exact model wording. No complete solutions are provided.

[Back to all weeks](../README.md)
