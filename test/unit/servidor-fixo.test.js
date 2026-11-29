const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { createConfig, DEFAULT_SERVER_URL } = require("../../src/main/config");

// O app instalado fala só com a INOVAS: não aceita endereço salvo nem variável.
const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), "pdv-config-"));

test("servidor é sempre inovasfood.com.br no app instalado", () => {
  const dir = tempDir();
  fs.writeFileSync(path.join(dir, "config.json"), JSON.stringify({ serverUrl: "https://site-falso.com", outra: 1 }));
  const config = createConfig({ directory: dir, env: { INOVAS_PDV_SERVER: "https://site-falso.com" } });
  assert.equal(DEFAULT_SERVER_URL, "https://inovasfood.com.br");
  assert.equal(config.getServerUrl(), "https://inovasfood.com.br");
  // O endereço antigo salvo é apagado; o resto continua.
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, "config.json"), "utf8")), { outra: 1 });
  config.set("serverUrl", "https://site-falso.com");
  assert.equal(config.getServerUrl(), "https://inovasfood.com.br");
  assert.equal(typeof config.setServerUrl, "undefined");
});

test("só o app rodando do código (testes) aceita outro servidor", () => {
  const config = createConfig({ directory: tempDir(), env: { INOVAS_PDV_SERVER: "http://127.0.0.1:3000" }, allowServerOverride: true });
  assert.equal(config.getServerUrl(), "http://127.0.0.1:3000");
});

test("tela de login não tem opção de trocar o servidor", () => {
  const root = path.join(__dirname, "..", "..", "src");
  const html = fs.readFileSync(path.join(root, "renderer", "shell.html"), "utf8");
  const preload = fs.readFileSync(path.join(root, "preload", "shell-preload.js"), "utf8");
  const main = fs.readFileSync(path.join(root, "main", "main.js"), "utf8");
  assert.ok(!/server-edit|server-input|Alterar/.test(html));
  assert.ok(!/setServer|set-server/.test(preload + main));
});
