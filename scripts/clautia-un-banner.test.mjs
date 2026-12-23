import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const pages = path.join(import.meta.dirname, "../src/pages");

function archivosAstro(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...archivosAstro(full));
    else if (entry.name.endsWith(".astro")) out.push(full);
  }
  return out;
}

function huecos(src) {
  return [...src.matchAll(/<ClautiaSlot\b[^>]*\bhueco="([^"]+)"/g)].map((m) => m[1]);
}

test("ninguna página pinta el megabanner de intro y el banner final a la vez", () => {
  const dobles = [];
  for (const file of archivosAstro(pages)) {
    const src = readFileSync(file, "utf8");
    const slots = huecos(src);
    if (slots.includes("intro") && slots.includes("editorial")) {
      dobles.push(path.relative(pages, file));
    }
  }
  assert.deepEqual(dobles, []);
});

test("el blog, la actualidad y las guías dejan un solo hueco de Clautia", () => {
  const uno = [
    "blog/[slug].astro",
    "actualidad/[slug].astro",
    "agenda/[slug].astro",
    "guias/[slug].astro",
    "fiestas/[slug].astro",
    "escapadas/[region].astro",
    "comunidad/index.astro",
  ];
  for (const rel of uno) {
    const slots = huecos(readFileSync(path.join(pages, rel), "utf8"));
    assert.deepEqual(slots, ["intro"], rel);
  }
});
