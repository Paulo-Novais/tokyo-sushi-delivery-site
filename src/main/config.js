"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { normalizeServerUrl } = require("../shared/modules");

// O app INOVAS PDV fala SOMENTE com o servidor da INOVAS. Não existe opção
// para trocar o endereço: nem na tela, nem em arquivo salvo no computador.
// A única exceção é o app rodando a partir do código (não instalado), para os
// testes automáticos da equipe: INOVAS_PDV_SERVER=<url>.
const DEFAULT_SERVER_URL = "https://inovasfood.com.br";

const createConfig = ({ directory, env = process.env, allowServerOverride = false }) => {
  const filePath = path.join(directory, "config.json");
  let data = {};
  try {
    data = JSON.parse(fs.readFileSync(filePath, "utf8")) || {};
  } catch {
    data = {};
  }

  const persist = () => {
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  };

  // Versões antigas guardavam um endereço trocado na tela de login: é ignorado
  // e apagado.
  if (Object.prototype.hasOwnProperty.call(data, "serverUrl")) {
    delete data.serverUrl;
    try {
      persist();
    } catch {
      // Sem permissão para gravar: o endereço salvo já é ignorado de qualquer jeito.
    }
  }

  const testServer = allowServerOverride ? normalizeServerUrl(env.INOVAS_PDV_SERVER) : null;

  return {
    getServerUrl: () => testServer || DEFAULT_SERVER_URL,
    get(key, fallback) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : fallback;
    },
    set(key, value) {
      if (key === "serverUrl") return;
      data[key] = value;
      persist();
    },
  };
};

module.exports = { DEFAULT_SERVER_URL, createConfig };
