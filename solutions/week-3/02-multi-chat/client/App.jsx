import { useState } from "react";
import { api } from "../../../shared/client/api.js";

const createChat = () => ({ id: crypto.randomUUID(), title: "New chat", messages: [], draft: "", error: "" });

export default function App() {
  // Lives in this tab only, so a refresh starts again with one empty chat.
  const [chats, setChats] = useState(() => [createChat()]);
  const [activeId, setActiveId] = useState(chats[0].id);
  const [pending, setPending] = useState(null); // { id, prompt } of the one request in flight

  const active = chats.find((chat) => chat.id === activeId);
  const update = (id, change) =>
    setChats((current) => current.map((chat) => (chat.id === id ? { ...chat, ...change(chat) } : chat)));

  function newChat() {
    const chat = createChat();
    setChats((current) => [chat, ...current]);
    setActiveId(chat.id);
  }

  // Deletes the server's history for this ID as well as the local transcript.
  async function deleteChat() {
    const { id } = active;
    try {
      await api(`/tutor/conversations/${id}`, "DELETE");
    } catch (err) {
      return update(id, () => ({ error: err.message }));
    }
    const rest = chats.filter((chat) => chat.id !== id);
    const next = rest.length ? rest : [createChat()];
    setChats(next);
    setActiveId(next[0].id);
  }

  async function send(e) {
    e.preventDefault();
    const { id } = active; // captured now, because the user may switch chats while waiting
    const prompt = active.draft.trim();
    if (!prompt || pending) return;
    setPending({ id, prompt });
    update(id, () => ({ draft: "", error: "" }));
    try {
      const { response } = await api("/tutor/chat", "POST", { conversationId: id, prompt });
      update(id, (chat) => ({
        title: chat.messages.length ? chat.title : prompt.slice(0, 40),
        messages: [...chat.messages, { role: "You", text: prompt }, { role: "Tutor", text: response }],
      }));
    } catch (err) {
      // The server stored nothing, so give the question back instead of showing a turn.
      update(id, (chat) => ({ error: err.message, draft: chat.draft || prompt }));
    } finally {
      setPending(null);
    }
  }

  const waitingHere = pending?.id === activeId;
  const messages = waitingHere ? [...active.messages, { role: "You", text: pending.prompt }] : active.messages;

  return (
    <main>
      <h1>Coding tutor</h1>
      <div className="chat">
        <section className="panel">
          <button onClick={newChat}>New chat</button>
          <ul>
            {chats.map((chat) => (
              <li key={chat.id}>
                <button className="secondary" aria-current={chat.id === activeId} onClick={() => setActiveId(chat.id)}>
                  {chat.title}
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className="panel">
          <div className="actions">
            <small>Conversation {activeId}</small>
            <button className="secondary" onClick={deleteChat} disabled={!!pending}>Delete chat</button>
          </div>
          <div className="messages">
            {messages.map((m, i) => (
              <p className="text" key={i}><strong>{m.role}: </strong>{m.text}</p>
            ))}
            {!messages.length && <p>Ask a coding question to start.</p>}
            {waitingHere && <p role="status">Thinking…</p>}
          </div>
          {active.error && <p role="alert" className="error">{active.error}</p>}
          <form onSubmit={send}>
            <label>
              Your message
              <textarea value={active.draft} onChange={(e) => update(activeId, () => ({ draft: e.target.value }))} />
            </label>
            <button disabled={!!pending || !active.draft.trim()}>{pending ? "Waiting for a reply…" : "Send"}</button>
          </form>
        </section>
      </div>
    </main>
  );
}
