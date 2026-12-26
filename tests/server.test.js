const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const path = require("node:path");
const { after, before, test } = require("node:test");

const PORT = 5099;
const url = `http://127.0.0.1:${PORT}`;
let server;

// Starts the real server without a database: nothing listens on port 1.
before(async () => {
  server = spawn(process.execPath, [path.join(__dirname, "../index.js")], {
    env: { ...process.env, PORT, MONGODB_URI: "mongodb://127.0.0.1:1/test" },
    stdio: "ignore",
  });
  for (let i = 0; i < 50; i++) {
    try {
      await fetch(url);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  throw new Error("The server did not start");
});

after(() => server.kill());

test("reports that it is healthy", async () => {
  const res = await fetch(`${url}/api/health`);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).status, "OK");
});

test("allows requests from other origins", async () => {
  const res = await fetch(url, { headers: { Origin: "https://example.com" } });
  assert.equal(res.headers.get("access-control-allow-origin"), "*");
});

test("answers with JSON errors when the database is not connected", async () => {
  const list = await fetch(`${url}/api/products`);
  assert.equal(list.status, 500);
  assert.equal((await list.json()).message, "Error fetching products");

  const one = await fetch(`${url}/api/products/not-an-id`);
  assert.equal(one.status, 500);
  assert.equal((await one.json()).message, "Error fetching product");
});

test("returns 404 for unknown routes", async () => {
  assert.equal((await fetch(`${url}/nothing-here`)).status, 404);
});
