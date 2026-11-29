"use strict";

// Tema claro/escuro: o botão no topo do app troca o app e o Gestor juntos,
// fica salvo neste computador e volta igual ao abrir de novo.
// Rodar como o app.e2e.js (servidor local de validação do site + xvfb-run).

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { _electron: electron } = require("playwright-core");
const { seed, BASE } = require("./seed-local-gestor");

const APP_DIR = path.resolve(__dirname, "..", "..");
const SHOTS = process.env.PDV_SHOTS_DIR || "";

const launch = async (userData) => {
  const app = await electron.launch({
    executablePath: require("electron"),
    args: [APP_DIR, "--no-sandbox", "--password-store=basic"],
    env: {
      ...process.env,
      INOVAS_PDV_SERVER: BASE,
      INOVAS_PDV_USER_DATA: userData,
      INOVAS_PDV_WINDOW_SIZE: "1366x768",
      INOVAS_PDV_TEST_ALLOW_BASIC_STORE: "1",
    },
  });
  return { app, win: await app.firstWindow() };
};

const gestorTheme = (app) =>
  app.evaluate(async ({ BrowserWindow }) => {
    const [view] = BrowserWindow.getAllWindows()[0].contentView.children;
    if (!view) return null;
    try {
      return await view.webContents.executeJavaScript(
        "(() => ({ section: document.body ? document.body.dataset.adminSection : '', theme: document.body ? document.body.dataset.adminTheme : '' }))()"
      );
    } catch {
      return null;
    }
  });

const waitFor = async (fn, { timeout = 20000, message = "condição" } = {}) => {
  const end = Date.now() + timeout;
  let last;
  while (Date.now() < end) {
    last = await fn();
    if (last) return last;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Tempo esgotado esperando ${message}. Último valor: ${JSON.stringify(last)}`);
};

const shot = async (app, win, name) => {
  if (!SHOTS) return;
  const image = await app.evaluate(async ({ BrowserWindow }) => (await BrowserWindow.getAllWindows()[0].webContents.capturePage()).toPNG().toString("base64"));
  fs.writeFileSync(path.join(SHOTS, `${name}-shell.png`), Buffer.from(image, "base64"));
  const gestorImage = await app.evaluate(async ({ BrowserWindow }) => {
    const [view] = BrowserWindow.getAllWindows()[0].contentView.children;
    return view ? (await view.webContents.capturePage()).toPNG().toString("base64") : "";
  });
  if (gestorImage) fs.writeFileSync(path.join(SHOTS, `${name}-gestor.png`), Buffer.from(gestorImage, "base64"));
};

let data;
test.before(async () => {
  data = await seed();
});

test("botão Claro/Escuro troca o app e o Gestor juntos e fica salvo", async () => {
  const userData = fs.mkdtempSync(path.join(os.tmpdir(), "pdv-tema-"));
  let { app, win } = await launch(userData);
  try {
    await win.waitForSelector('body[data-phase="login"]', { timeout: 20000 });
    await win.fill("#identifier", data.a.cashier.login);
    await win.fill("#password", data.a.cashier.password);
    await win.click("#login-submit");
    await win.waitForSelector('body[data-phase="app"]', { timeout: 20000 });
    await waitFor(async () => {
      const info = await gestorTheme(app);
      return info && info.section === "orders" && info.theme === "light" ? info : null;
    }, { message: "Pedidos no tema claro" });
    assert.equal(await win.getAttribute('[data-theme-pick="light"]', "aria-pressed"), "true");

    // Versão instalada no canto inferior esquerdo do menu.
    const version = require(path.join(APP_DIR, "package.json")).version;
    assert.equal((await win.textContent("#side-version")).trim(), `Versão ${version}`);
    const box = await win.evaluate(() => {
      const rect = document.querySelector("#side-version").getBoundingClientRect();
      return { left: rect.left, bottom: rect.bottom, height: window.innerHeight };
    });
    assert.ok(box.left < 60, "versão fica à esquerda");
    assert.ok(box.height - box.bottom < 40, "versão fica embaixo");

    await win.click('[data-theme-pick="dark"]');
    assert.equal(await win.evaluate(() => document.documentElement.dataset.theme), "dark");
    assert.equal(await win.getAttribute('[data-theme-pick="dark"]', "aria-pressed"), "true");
    await waitFor(async () => ((await gestorTheme(app))?.theme === "dark" ? true : null), { message: "Gestor no escuro" });
    const topBg = await win.evaluate(() => getComputedStyle(document.querySelector(".top")).backgroundColor);
    assert.equal(topBg, "rgb(22, 26, 34)");
    await new Promise((resolve) => setTimeout(resolve, 600));
    await shot(app, win, "escuro");
  } finally {
    await app.close();
  }

  // Abriu de novo: continua escuro, o Gestor já abre escuro.
  ({ app, win } = await launch(userData));
  try {
    await win.waitForSelector('body[data-phase="app"]', { timeout: 30000 });
    assert.equal(await win.evaluate(() => document.documentElement.dataset.theme), "dark");
    await waitFor(async () => {
      const info = await gestorTheme(app);
      return info && info.section === "orders" && info.theme === "dark" ? info : null;
    }, { message: "Pedidos abrindo no escuro" });

    await win.click('[data-theme-pick="light"]');
    await waitFor(async () => ((await gestorTheme(app))?.theme === "light" ? true : null), { message: "Gestor no claro" });
    await new Promise((resolve) => setTimeout(resolve, 600));
    await shot(app, win, "claro");
  } finally {
    await app.close();
  }
});
