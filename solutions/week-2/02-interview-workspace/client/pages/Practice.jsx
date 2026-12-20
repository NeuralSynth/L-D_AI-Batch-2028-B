import { useState } from "react";
import { api } from "../../../../shared/client/api.js";
import { useAction } from "../../../../shared/client/useAction.js";

export default function Practice({ profileId }) {
  const [count, setCount] = useState(5);
  const [questions, setQuestions] = useState("");
  const [form, setForm] = useState({ question: "", answer: "", rubric: "conceptual" });
  const [feedback, setFeedback] = useState("");
  const generation = useAction();
  const review = useAction();
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  function generate(e) {
    e.preventDefault();
    generation.run(async () => {
      const saved = await api("/practice/generate", "POST", { profileId, questionCount: Number(count) });
      setQuestions(saved.questionsText);
    });
  }

  function submitAnswer(e) {
    e.preventDefault();
    setFeedback("");
    review.run(async () => {
      const saved = await api("/practice/review", "POST", { profileId, ...form });
      setFeedback(saved.feedback);
    });
  }

  return (
    <>
      <form className="panel" onSubmit={generate}>
        <h2>Generate questions</h2>
        <label>
          Number of questions
          <input type="number" min="1" max="10" required value={count} onChange={(e) => setCount(e.target.value)} />
        </label>
        <button disabled={generation.busy}>{generation.busy ? "Generating…" : "Generate"}</button>
        {generation.error && <p role="alert" className="error">{generation.error}</p>}
        {questions && <p className="text">{questions}</p>}
      </form>
      <form className="panel" onSubmit={submitAnswer}>
        <h2>Get feedback on an answer</h2>
        <label>Question<textarea required maxLength={2000} value={form.question} onChange={set("question")} /></label>
        <label>Your answer<textarea required maxLength={10000} value={form.answer} onChange={set("answer")} /></label>
        <label>
          Rubric
          <select value={form.rubric} onChange={set("rubric")}>
            <option value="conceptual">Conceptual interview</option>
            <option value="coding">Coding interview</option>
          </select>
        </label>
        <button disabled={review.busy}>{review.busy ? "Reviewing…" : "Review my answer"}</button>
        {review.error && <p role="alert" className="error">{review.error}</p>}
        {feedback && <p className="text" role="status">{feedback}</p>}
      </form>
    </>
  );
}
