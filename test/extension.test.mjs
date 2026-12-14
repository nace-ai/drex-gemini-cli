// The Gemini CLI manifest: same version as package.json, the server it starts exists, and the key is a setting.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const manifest = JSON.parse(read("gemini-extension.json"));
const pkg = JSON.parse(read("package.json"));

test("manifest version matches package.json", () => {
  assert.equal(manifest.version, pkg.version);
  assert.match(manifest.name, /^[a-z0-9-]+$/);
});

test("the MCP server is server.mjs in the extension", () => {
  const server = manifest.mcpServers.drex;
  assert.equal(server.command, "node");
  assert.deepEqual(server.args, ["${extensionPath}${/}server.mjs"]);
  assert.ok(existsSync(new URL("../server.mjs", import.meta.url)));
});

// Gemini CLI drops variables named like secrets from an extension's environment. The setting (asked for at install)
// wins; the env entry passes an exported DREX_API_KEY through when the setting is skipped.
test("DREX_API_KEY reaches the server from the setting or the shell", () => {
  const key = manifest.settings.find((s) => s.envVar === "DREX_API_KEY");
  assert.equal(key?.sensitive, true);
  assert.deepEqual(manifest.mcpServers.drex.env, { DREX_API_KEY: "$DREX_API_KEY" });
});

test("the context file exists and names the tool", () => {
  assert.match(read(manifest.contextFileName), /drex_decide/);
});
