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
  const markup = await home.text();
  for (const scriptName of ["core", "data", "views", "dialogs", "app"]) {
    assert.match(markup, new RegExp(`scripts/${scriptName}\\.js`));
    const script = await fetch(`${baseUrl}/scripts/${scriptName}.js`);
    assert.equal(script.status, 200, `${scriptName}.js should be served`);
    assert.match(script.headers.get("content-type"), /javascript/);
  }

  const stylesheet = await fetch(`${baseUrl}/styles/app.css`);
  assert.equal(stylesheet.status, 200);
  assert.match(stylesheet.headers.get("content-type"), /text\/css/);

  const outsidePublic = await fetch(`${baseUrl}/%2e%2e%2fREADME.md`);
  assert.equal(outsidePublic.status, 403);

  const unsupportedMethod = await fetch(baseUrl, { method: "POST" });
  assert.equal(unsupportedMethod.status, 405);

  const head = await fetch(baseUrl, { method: "HEAD" });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), "");
});
