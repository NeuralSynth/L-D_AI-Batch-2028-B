import { useState } from "react";
import { api } from "../../../shared/client/api.js";
import { useAction } from "../../../shared/client/useAction.js";

// The assignment's mock rubric, ready to save or edit.
const MOCK = {
  title: "Express API project",
  assignmentInstructions: "Build a small CRUD API with Express and MongoDB.",
  criteria: [
    "Functionality: The required endpoints exist and behave as specified",
    "Validation: Invalid input is rejected before any write",
    "Error handling: Failures return suitable status codes without leaking details",
    "Code organization: Routes, controllers and models are separated",
  ].join("\n"),
};

const parseCriteria = (text) =>
  text
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => {
      const [name, ...description] = line.split(":");
      return { name, description: description.join(":") };
    });

export default function RubricForm({ onSaved }) {
  const [form, setForm] = useState(MOCK);
  const { busy, error, run } = useAction();
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  function submit(e) {
    e.preventDefault();
    run(async () => {
      await api("/rubrics", "POST", { ...form, criteria: parseCriteria(form.criteria) });
      await onSaved();
    });
  }

  return (
    <details className="panel">
      <summary>New rubric</summary>
      <form onSubmit={submit}>
        <label>Title<input required maxLength={200} value={form.title} onChange={set("title")} /></label>
        <label>
          Assignment instructions
          <textarea required maxLength={5000} value={form.assignmentInstructions} onChange={set("assignmentInstructions")} />
        </label>
        <label>
          Criteria (one per line, as "name: description")
          <textarea required rows={5} value={form.criteria} onChange={set("criteria")} />
        </label>
        {error && <p role="alert" className="error">{error}</p>}
        <button disabled={busy}>{busy ? "Saving…" : "Save rubric"}</button>
      </form>
    </details>
  );
}
