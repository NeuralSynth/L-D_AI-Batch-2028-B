// Three milestones with one interface, so the same app can run on each.
// All of them live in RAM and grow without limit.

// Stage 1: remembers nothing. The model sees only the current message.
export const createStatelessMemory = () => ({
  getHistory: () => [],
  saveTurn() {},
  clear() {},
});

// Stage 2: one array for everybody. Deliberately unsafe: the conversation ID is
// ignored, so every chat sees every other chat's messages.
export function createArrayMemory() {
  const history = [];
  return {
    getHistory: () => [...history],
    saveTurn(id, prompt, response) {
      history.push({ role: "user", content: prompt }, { role: "assistant", content: response });
    },
    clear() {
      history.length = 0;
    },
  };
}

// Stage 3: one history per conversation ID.
export function createMapMemory() {
  const conversations = new Map();
  return {
    getHistory: (id) => [...(conversations.get(id) ?? [])],
    saveTurn(id, prompt, response) {
      if (!conversations.has(id)) conversations.set(id, []);
      conversations
        .get(id)
        .push({ role: "user", content: prompt }, { role: "assistant", content: response });
    },
    clear(id) {
      conversations.delete(id);
    },
  };
}

export const memoryStages = {
  stateless: createStatelessMemory,
  array: createArrayMemory,
  map: createMapMemory,
};
