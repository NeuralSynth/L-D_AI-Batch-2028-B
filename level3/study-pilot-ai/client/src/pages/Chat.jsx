import React, { useState } from "react";
import { api } from "../services/api.js";
export default function Chat() {
  const [conversationId, setConversationId] = useState(() => crypto.randomUUID()),
    [prompt, setPrompt] = useState(""),
    [messages, setMessages] = useState([]),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");

    console.log(conversationId)
  function newChat() {
    setConversationId(crypto.randomUUID());
    setMessages([]);
    setPrompt("");
    setError("");
  }
  async function send(e) {
    e.preventDefault();
    if (!prompt.trim() || busy) return;
    const text = prompt.trim();
    setPrompt("");
    setBusy(true);
    setError("");
    setMessages((m) => [...m, { role: "You", text }]);
    try {
      const data = await api("/ai/chat", "POST", { prompt: text, conversationId : conversationId });
      setMessages((m) => [...m, { role: "Assistant", text: data.response }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <h1>AI study assistant</h1>
      <p>
        Classroom integration point. Messages are displayed locally; only the
        current prompt is sent.
      </p>
      <button type="button" onClick={newChat} disabled={busy}>
        New chat
      </button>
      <section className="panel chat">
        <div className="messages">
          {messages.length ? (
            messages.map((m, i) => (
              <div className="bubble" key={i}>
                <strong>{m.role}</strong>
                <p>{m.text}</p>
              </div>
            ))
          ) : (
            <p>
              Ask a study question to get started once the AI backend is
              implemented.
            </p>
          )}
        </div>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <form onSubmit={send}>
          <label>
            Your question
            <textarea
              required
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </label>
          <button disabled={busy || !prompt.trim()}>
            {busy ? "Sending…" : "Send"}
          </button>
        </form>
      </section>
    </>
  );
}