import { useEffect, useState } from "react";
import { api } from "../../../../shared/client/api.js";
import { useAction } from "../../../../shared/client/useAction.js";

export default function History({ profileId }) {
  const [reviews, setReviews] = useState(null);
  const { error, run } = useAction();

  useEffect(() => {
    run(async () => setReviews(await api(`/profiles/${profileId}/reviews`)));
  }, []);

  if (error) return <p role="alert" className="error">{error}</p>;
  if (!reviews) return <p role="status">Loading reviews…</p>;
  if (!reviews.length) return <p>No reviews for this profile yet.</p>;
  return reviews.map((r) => (
    <article className="panel" key={r._id}>
      <span className="tag">{r.rubric}</span> <small>{new Date(r.createdAt).toLocaleString()}</small>
      <h2>{r.question}</h2>
      <p className="text"><strong>Your answer: </strong>{r.answer}</p>
      <p className="text">{r.feedback}</p>
    </article>
  ));
}
