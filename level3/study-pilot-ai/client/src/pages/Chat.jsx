import React, { useState } from "react";
import { api } from "../services/api.js";

function createConversation() {
  return { id: crypto.randomUUID(), messages: [] };
}

export default function Chat() {
  const [conversations, setConversations] = useState(() => [createConversation()]);
  const [conversationId, setConversationId] = useState(() => conversations[0].id);
  const [prompt, setPrompt] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");

  const messages = conversations.find((c) => c.id === conversationId)?.messages ?? [];

  function addMessage(id, message) {
    setConversations((cs) =>
      cs.map((c) => (c.id === id ? { ...c, messages: [...c.messages, message] } : c))
    );
  }

  function newChat() {
    const conversation = createConversation();
    setConversations((cs) => [conversation, ...cs]);
    setConversationId(conversation.id);
    setPrompt("");
    setError("");
  }

  function switchChat(id) {
    setConversationId(id);
    setError("");
  }

  async function send(e) {
    e.preventDefault();
    if (!prompt.trim() || busy) return;
    const text = prompt.trim();
    const id = conversationId;
    setPrompt("");
    setBusy(true);
    setError("");
    addMessage(id, { role: "You", text });
    try {
      const data = await api("/ai/chat", "POST", { prompt: text, conversationId: id });
      addMessage(id, { role: "Assistant", text: data.response });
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
      <div className="chat-layout">
        <aside className="panel chat-sidebar">
          <button type="button" onClick={newChat}>
            + New chat
          </button>
          <ul>
            {conversations.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => switchChat(c.id)}
                  aria-current={c.id === conversationId ? "true" : undefined}
                  className={`chat-sidebar-item${c.id === conversationId ? " active" : ""}`}
                  title={c.messages[0]?.text || "New chat"}
                >
                  {c.messages[0]?.text || "New chat"}
                </button>
              </li>
            ))}
          </ul>
        </aside>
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
      </div>
    </>
  );
}