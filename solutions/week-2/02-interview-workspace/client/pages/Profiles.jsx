import { useState } from "react";
import { api } from "../../../../shared/client/api.js";
import { useAction } from "../../../../shared/client/useAction.js";

const EMPTY = { role: "", experienceLevel: "Beginner", topics: "" };

export default function Profiles({ onCreated }) {
  const [form, setForm] = useState(EMPTY);
  const { busy, error, run } = useAction();
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  function submit(e) {
    e.preventDefault();
    run(async () => {
      const topics = form.topics.split(",").map((t) => t.trim()).filter(Boolean);
      onCreated(await api("/profiles", "POST", { ...form, topics }));
      setForm(EMPTY);
    });
  }

  return (
    <form className="panel" onSubmit={submit}>
      <h2>New profile</h2>
      <label>Role<input required maxLength={120} value={form.role} onChange={set("role")} /></label>
      <label>
        Experience level
        <select value={form.experienceLevel} onChange={set("experienceLevel")}>
          <option>Beginner</option>
          <option>Intermediate</option>
          <option>Advanced</option>
        </select>
      </label>
      <label>Topics (comma separated)<input required value={form.topics} onChange={set("topics")} /></label>
      {error && <p role="alert" className="error">{error}</p>}
      <button disabled={busy}>{busy ? "Saving…" : "Save profile"}</button>
    </form>
  );
}
