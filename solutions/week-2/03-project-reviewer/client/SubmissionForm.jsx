import { useState } from "react";
import { api } from "../../../shared/client/api.js";
import { useAction } from "../../../shared/client/useAction.js";

const EMPTY = { rubricId: "", projectName: "", summary: "", codeExcerpt: "" };

export default function SubmissionForm({ rubrics, onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const { busy, error, run } = useAction();
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  function submit(e) {
    e.preventDefault();
    run(async () => {
      await api("/submissions", "POST", form);
      setForm(EMPTY);
      await onSaved();
    });
  }

  return (
    <details className="panel">
      <summary>New submission (synthetic data only)</summary>
      <form onSubmit={submit}>
        <label>
          Rubric
          <select required value={form.rubricId} onChange={set("rubricId")}>
            <option value="">Select a rubric</option>
            {rubrics.map((r) => <option key={r._id} value={r._id}>{r.title}</option>)}
          </select>
        </label>
        <label>Project name<input required maxLength={200} value={form.projectName} onChange={set("projectName")} /></label>
        <label>Summary<textarea required maxLength={5000} value={form.summary} onChange={set("summary")} /></label>
        <label>Code excerpt (optional)<textarea maxLength={20000} value={form.codeExcerpt} onChange={set("codeExcerpt")} /></label>
        {error && <p role="alert" className="error">{error}</p>}
        <button disabled={busy}>{busy ? "Saving…" : "Save submission"}</button>
      </form>
    </details>
  );
}
