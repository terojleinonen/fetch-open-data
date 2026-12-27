import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../lib/library-trail.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 } }).outputText;
const { readLibraryMemory, librarianNote, libraryStops } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

test("invalid or outdated browser memory cannot invent trail stops or reveal names", () => {
  for (const value of [null, "broken", "null", "[]", "42"]) {
    assert.deepEqual(readLibraryMemory(value), { visited: [], revealed: false });
  }
  assert.deepEqual(readLibraryMemory(JSON.stringify({ visited: ["it", "unknown", null, "it", "derry"], revealed: "true" })), {
    visited: ["it", "derry"], revealed: false,
  });
});

test("the unsigned note changes with progress, and resets for a forgotten visit", () => {
  assert.equal(librarianNote({ visited: [], revealed: false }).heading, "I thought you might come.");
  assert.equal(librarianNote({ visited: ["it"], revealed: false }).heading, "You left a page open.");
  assert.equal(librarianNote({ visited: ["derry"], revealed: false }).heading, "You have been to Derry.");
  assert.equal(librarianNote({ visited: libraryStops.map(stop => stop.id), revealed: true }).heading, "You found the other book.");
});

test("the guided trail points to existing archive records", async () => {
  const works = JSON.parse(await readFile(new URL("../catalogue-v2/public/site.json", import.meta.url), "utf8")).works;
  const characters = JSON.parse(await readFile(new URL("../catalogue-v2/public/site.json", import.meta.url), "utf8")).characters;
  const redirects = JSON.parse(await readFile(new URL("../catalogue-v2/public/site.json", import.meta.url), "utf8")).routeRedirects;
  const slug = value => value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  for (const stop of libraryStops) {
    if (stop.record.startsWith("/works/")) assert.ok(works.some(work => `/works/${slug(work.title)}` === stop.record));
    if (stop.record.startsWith("/characters/")) assert.ok(characters.some(character => `/characters/${slug(character.name)}` === stop.record) || redirects.some(r=>r.source_path===stop.record&&r.destination.startsWith("/characters?q=")));
  }
});

test("the new desk image stays below the 150 kB mobile hero budget", async () => {
  assert.ok((await stat(new URL("../public/art/library/desk-v1.webp", import.meta.url))).size < 150_000);
});
