import { useEffect, useState } from "react";
import { api } from "../../../shared/client/api.js";
import { useAction } from "../../../shared/client/useAction.js";
import RubricForm from "./RubricForm.jsx";
import SubmissionForm from "./SubmissionForm.jsx";
import SubmissionReviews from "./SubmissionReviews.jsx";

export default function App() {
  const [rubrics, setRubrics] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const { busy, error, run } = useAction();

  async function load() {
    const [savedRubrics, savedSubmissions] = await Promise.all([api("/rubrics"), api("/submissions")]);
    setRubrics(savedRubrics);
    setSubmissions(savedSubmissions);
  }
  useEffect(() => {
    run(load);
  }, []);

  return (
    <main>
      <h1>Project submission reviews</h1>
      {error && <p role="alert" className="error">{error}</p>}
      <RubricForm onSaved={load} />
      <SubmissionForm rubrics={rubrics} onSaved={load} />
      <section className="panel">
        <h2>Submissions</h2>
        {busy && <p role="status">Loading…</p>}
        {!busy && !submissions.length && <p>No submissions yet.</p>}
        <div className="actions">
          {submissions.map((s) => (
            <button key={s._id} className="secondary" aria-current={s._id === selectedId} onClick={() => setSelectedId(s._id)}>
              {s.projectName} · {s.rubricId?.title} · {s.status}
            </button>
          ))}
        </div>
      </section>
      {selectedId && (
        <SubmissionReviews
          key={selectedId}
          submission={submissions.find((s) => s._id === selectedId)}
          onApproved={load}
        />
      )}
    </main>
  );
}
