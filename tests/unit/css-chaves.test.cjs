const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

// Uma chave "{" sem fechar faz o navegador ignorar todo o CSS que vem depois
// (já aconteceu num merge e o painel de Pedidos do app perdeu o visual novo).
const ROOT = path.join(__dirname, "..", "..");
const SKIP = new Set(["node_modules", ".git", ".vercel", "artifacts", "test-results", ".tmp"]);

const cssFiles = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (SKIP.has(entry.name)) return [];
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return cssFiles(full);
    return entry.name.endsWith(".css") ? [full] : [];
  });

const firstUnbalanced = (css) => {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, "\"\"");
  let depth = 0;
  for (const char of clean) {
    if (char === "{") depth += 1;
    if (char === "}") depth -= 1;
    if (depth < 0) return "tem \"}\" sobrando";
  }
  return depth === 0 ? "" : `faltam ${depth} "}"`;
};

test("todos os arquivos CSS têm as chaves fechadas", () => {
  const files = cssFiles(ROOT);
  assert.ok(files.length > 5);
  const problems = files.map((file) => [path.relative(ROOT, file), firstUnbalanced(fs.readFileSync(file, "utf8"))]).filter(([, msg]) => msg);
  assert.deepEqual(problems, []);
});
