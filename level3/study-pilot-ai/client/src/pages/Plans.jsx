import React, { useState } from "react";
import { api } from "../services/api.js";
export default function Plans({ goals, plans, run }) {
  const [goalId, setGoal] = useState(""),
    [title, setTitle] = useState(""),
    [notes, setNotes] = useState(""),
    [tasks, setTasks] = useState(""),
    [editing, setEditing] = useState(null),
    [draft, setDraft] = useState(null),
    [previewing, setPreviewing] = useState(false),
    [confirming, setConfirming] = useState(false),
    [previewError, setPreviewError] = useState("");
  // A draft belongs to one goal. It is hidden while another goal is selected.
  const visibleDraft = !editing && draft?.goalId === goalId ? draft : null;
  async function preview() {
    setPreviewing(true);
    setPreviewError("");
    try {
      setDraft(await api("/plans/preview", "POST", { goalId }));
    } catch (e) {
      setPreviewError(e.message);
    } finally {
      setPreviewing(false);
    }
  }
  async function confirmDraft() {
    setConfirming(true);
    const { goalVersion, previewId, generatedPlan } = draft;
    if (await run("/plans/confirm", "POST", { goalId, goalVersion, previewId, generatedPlan }))
      setDraft(null);
    setConfirming(false);
  }
  function reset() {
    setEditing(null);
    setTitle("");
    setNotes("");
    setTasks("");
  }
  async function submit(e) {
    e.preventDefault();
    const lines = tasks
      .split("\n")
      .map((t) => t.trim())
      .filter(Boolean);
    const prior = plans.find((p) => p._id === editing);
    const body = {
      title,
      generatedPlan: notes,
      tasks: lines.map((title) => {
        const old = prior?.tasks.find((t) => t.title === title);
        return old || { title };
      }),
    };
    if (!editing) body.goalId = goalId;
    if (
      await run(
        editing ? "/plans/" + editing : "/plans",
        editing ? "PATCH" : "POST",
        body,
      )
    )
      reset();
  }
  return (
    <>
      <h1>Study plans</h1>
      <section className="panel">
        <h2>{editing ? "Edit plan" : "Create a manual plan"}</h2>
        <form onSubmit={submit}>
          <label>
            Study goal
            <select
              required
              disabled={!!editing}
              value={goalId}
              onChange={(e) => {
                setGoal(e.target.value);
                setDraft(null);
                setPreviewError("");
              }}
            >
              <option value="">Select a goal</option>
              {goals.map((g) => (
                <option key={g._id} value={g._id}>
                  {g.subject}
                </option>
              ))}
            </select>
          </label>
          <label>
            Plan title
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label>
            Study notes
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>
          <label>
            Tasks (one per line)
            <textarea
              value={tasks}
              onChange={(e) => setTasks(e.target.value)}
            />
          </label>
          <div className="actions">
            <button>{editing ? "Save changes" : "Save plan"}</button>
            {editing ? (
              <button type="button" className="secondary" onClick={reset}>
                Cancel
              </button>
            ) : (
              <button
                type="button"
                className="secondary"
                disabled={!goalId || previewing || confirming}
                onClick={preview}
              >
                {previewing
                  ? "Generating…"
                  : visibleDraft
                    ? "Regenerate AI preview"
                    : "Preview AI plan"}
              </button>
            )}
          </div>
        </form>
        {previewing && <p role="status">Generating a preview…</p>}
        {previewError && (
          <p role="alert" className="error">
            {previewError}
          </p>
        )}
      </section>
      {visibleDraft && (
        <section className="panel">
          <h2>AI plan preview (not saved)</h2>
          <p>
            {visibleDraft.days} days, {visibleDraft.availableHours} hours in total. Edit the draft
            if needed, then save it.
          </p>
          <label>
            Draft plan
            <textarea
              rows={16}
              maxLength={50000}
              value={visibleDraft.generatedPlan}
              onChange={(e) => setDraft({ ...draft, generatedPlan: e.target.value })}
            />
          </label>
          <div className="actions">
            <button
              type="button"
              disabled={confirming || previewing || !visibleDraft.generatedPlan.trim()}
              onClick={confirmDraft}
            >
              {confirming ? "Saving…" : "Confirm and save"}
            </button>
            <button
              type="button"
              className="secondary"
              disabled={confirming}
              onClick={() => setDraft(null)}
            >
              Discard
            </button>
          </div>
        </section>
      )}
      <div className="cards">
        {plans.map((p) => {
          const total = p.tasks.length,
            done = p.tasks.filter((t) => t.completed).length;
          return (
            <article key={p._id}>
              <span className="tag">{p.goalId?.subject || "Study plan"}</span>
              <h2>{p.title}</h2>
              <p className="notes">{p.generatedPlan}</p>
              <progress max={total || 1} value={done} />
              <small>
                {done} / {total} tasks completed
              </small>
              {p.tasks.map((t) => (
                <label className="task" key={t._id}>
                  <input
                    type="checkbox"
                    checked={t.completed}
                    onChange={() =>
                      run("/plans/" + p._id, "PATCH", {
                        tasks: p.tasks.map((x) =>
                          x._id === t._id
                            ? { ...x, completed: !x.completed }
                            : x,
                        ),
                      })
                    }
                  />
                  <span>{t.title}</span>
                </label>
              ))}
              <div className="actions">
                <button
                  className="secondary"
                  onClick={() => {
                    setEditing(p._id);
                    setGoal(p.goalId?._id || "");
                    setTitle(p.title);
                    setNotes(p.generatedPlan);
                    setTasks(p.tasks.map((t) => t.title).join("\n"));
                  }}
                >
                  Edit
                </button>
                <button
                  className="danger"
                  onClick={() => {
                    if (confirm("Delete this plan?"))
                      run("/plans/" + p._id, "DELETE");
                  }}
                >
                  Delete
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {!plans.length && <p>No saved plans yet.</p>}
    </>
  );
}
