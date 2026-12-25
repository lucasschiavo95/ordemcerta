const test = require("node:test");
const assert = require("node:assert/strict");
const { createServer } = require("../../server.js");

test("static server serves organized assets and keeps requests inside public", async (context) => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  context.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
    server.closeAllConnections();
  }));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const home = await fetch(baseUrl);
  assert.equal(home.status, 200);
  assert.match(home.headers.get("content-type"), /text\/html/);
  assert.match(await home.text(), /scripts\/app\.js/);

  const script = await fetch(`${baseUrl}/scripts/core.js`);
  assert.equal(script.status, 200);
  assert.match(script.headers.get("content-type"), /javascript/);

  const outsidePublic = await fetch(`${baseUrl}/%2e%2e%2fREADME.md`);
  assert.equal(outsidePublic.status, 403);

  const unsupportedMethod = await fetch(baseUrl, { method: "POST" });
  assert.equal(unsupportedMethod.status, 405);
});
