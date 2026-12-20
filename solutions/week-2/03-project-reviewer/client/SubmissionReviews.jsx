import { useEffect, useState } from "react";
import { api } from "../../../shared/client/api.js";
import { useAction } from "../../../shared/client/useAction.js";

function DraftEditor({ review, onApproved }) {
  const [finalFeedback, setFinalFeedback] = useState(review.draftFeedback);
  const { busy, error, run } = useAction();

  const approve = () =>
    run(async () => {
      await api(`/reviews/${review._id}/approve`, "PATCH", { finalFeedback });
      await onApproved();
    });

  return (
    <>
      <label>
        Final feedback (edit before approving)
        <textarea rows={12} maxLength={50000} value={finalFeedback} onChange={(e) => setFinalFeedback(e.target.value)} />
      </label>
      {error && <p role="alert" className="error">{error}</p>}
      <button disabled={busy || !finalFeedback.trim()} onClick={approve}>
        {busy ? "Approving…" : "Approve feedback"}
      </button>
    </>
  );
}

export default function SubmissionReviews({ submission, onApproved }) {
  const [reviews, setReviews] = useState([]);
  const { busy, error, run } = useAction();
  const path = `/submissions/${submission._id}/reviews`;

  const load = async () => setReviews(await api(path));
  useEffect(() => {
    run(load);
  }, []);

  const generate = () =>
    run(async () => {
      await api(path, "POST");
      await load();
    });

  return (
    <section className="panel">
      <h2>{submission.projectName}</h2>
      <p className="text">{submission.summary}</p>
      {submission.codeExcerpt && <pre className="text">{submission.codeExcerpt}</pre>}
      <button disabled={busy} onClick={generate}>
        {busy ? "Working…" : reviews.length ? "Generate another draft" : "Generate AI draft"}
      </button>
      {error && <p role="alert" className="error">{error}</p>}
      {reviews.map((review) => (
        <article key={review._id}>
          <p>
            <span className="tag">{review.status}</span> {new Date(review.createdAt).toLocaleString()}
          </p>
          <details open={review.status === "draft"}>
            <summary>AI draft</summary>
            <p className="text">{review.draftFeedback}</p>
          </details>
          {review.status === "draft" ? (
            <DraftEditor
              review={review}
              onApproved={() => Promise.all([load(), onApproved()])}
            />
          ) : (
            <>
              <h2>Approved feedback</h2>
              <p className="text">{review.finalFeedback}</p>
            </>
          )}
        </article>
      ))}
    </section>
  );
}
