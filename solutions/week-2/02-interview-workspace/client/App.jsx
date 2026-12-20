import { useEffect, useState } from "react";
import { api } from "../../../shared/client/api.js";
import { useAction } from "../../../shared/client/useAction.js";
import History from "./pages/History.jsx";
import Practice from "./pages/Practice.jsx";
import Profiles from "./pages/Profiles.jsx";

const PAGES = { Profiles, Practice, History };

export default function App() {
  const [page, setPage] = useState("Profiles");
  const [profiles, setProfiles] = useState([]);
  const [profileId, setProfileId] = useState("");
  const { busy, error, run } = useAction();

  useEffect(() => {
    run(async () => {
      const saved = await api("/profiles");
      setProfiles(saved);
      setProfileId(saved[0]?._id ?? "");
    });
  }, []);

  function addProfile(profile) {
    setProfiles((current) => [profile, ...current]);
    setProfileId(profile._id);
  }

  const Page = PAGES[page];
  return (
    <main>
      <h1>Interview preparation</h1>
      <nav>
        {Object.keys(PAGES).map((name) => (
          <button key={name} className="secondary" aria-current={name === page} onClick={() => setPage(name)}>
            {name}
          </button>
        ))}
      </nav>
      {busy && <p role="status">Loading…</p>}
      {error && <p role="alert" className="error">{error}</p>}
      {profiles.length > 0 && (
        <label>
          Active profile
          <select value={profileId} onChange={(e) => setProfileId(e.target.value)}>
            {profiles.map((p) => (
              <option key={p._id} value={p._id}>
                {p.role} · {p.experienceLevel} · {p.topics.join(", ")}
              </option>
            ))}
          </select>
        </label>
      )}
      {page === "Profiles" || profileId ? (
        // The key resets page state, so one profile's results never show under another.
        <Page key={profileId} profileId={profileId} onCreated={addProfile} />
      ) : (
        !busy && <p>Create a profile first.</p>
      )}
    </main>
  );
}
