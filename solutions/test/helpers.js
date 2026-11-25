import { once } from "node:events";
import { after } from "node:test";

const servers = [];
after(() => servers.forEach((server) => server.close()));

// Starts an app on a free port and returns a small JSON client for it.
export async function serve(app) {
  const server = app.listen(0);
  await once(server, "listening");
  servers.push(server);
  const base = `http://localhost:${server.address().port}`;
  return async (method, path, body) => {
    const res = await fetch(base + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    return { status: res.status, body: text && JSON.parse(text) };
  };
}
