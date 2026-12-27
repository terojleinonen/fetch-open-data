import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../lib/literary-works.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 } }).outputText;
const { filterLiteraryWorks, literaryPageSize } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);
const item = (title, values = {}) => ({ id: title, title, href: `/works/${title}`, type: "book", places: [], adaptations: 0, searchText: "", ...values });
const records = [
  item("It", { year: 1986, places: ["Derry"], adaptations: 3, searchText: "Henry Bowers" }),
  item("Carrie", { year: 1974, adaptations: 3 }),
  item("Misery", { year: 1987, adaptations: 1 }),
  item("Insomnia", { year: 1994, places: ["Derry"] }),
  item("An undated story", { type: "short-story" }),
];
const defaults = { query: "", type: "all", trail: "all", order: "newest" };

test("literary search combines character and publication terms and ranks exact titles first", () => {
  assert.deepEqual(filterLiteraryWorks(records, { ...defaults, query: "Henry 1986" }).map(x => x.title), ["It"]);
  assert.equal(filterLiteraryWorks(records, { ...defaults, query: "IT" })[0].title, "It");
  assert.equal(filterLiteraryWorks(records, { ...defaults, query: "no such title" }).length, 0);
});

test("reading paths use their documented connections and respect type filters", () => {
  assert.deepEqual(filterLiteraryWorks(records, { ...defaults, trail: "derry" }).map(x => x.title), ["Insomnia", "It"]);
  assert.deepEqual(filterLiteraryWorks(records, { ...defaults, trail: "first" }).map(x => x.title), ["Misery", "Carrie"]);
  assert.equal(filterLiteraryWorks(records, { ...defaults, trail: "screen" }).length, 3);
  assert.equal(filterLiteraryWorks(records, { ...defaults, trail: "screen", type: "short-story" }).length, 0);
});

test("unknown publication years remain last in both chronological directions", () => {
  for (const order of ["newest", "oldest"]) {
    assert.equal(filterLiteraryWorks(records, { ...defaults, order }).at(-1).title, "An undated story");
  }
  assert.equal(filterLiteraryWorks(records, { ...defaults, order: "oldest" })[0].title, "Carrie");
  assert.equal(filterLiteraryWorks(records, { ...defaults, order: "title" })[0].title, "An undated story");
  assert.equal(literaryPageSize, 24);
});
