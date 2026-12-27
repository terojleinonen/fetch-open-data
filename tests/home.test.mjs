import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../lib/home-library.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 } }).outputText;
const { searchLibrary, readingSelections } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

test("home search matches every word and puts an exact title first", () => {
  const records = [{ title: "The Shining", kind: "Book / story", href: "/works/the-shining" }, { title: "Shining", kind: "Character", href: "/characters/shining" }, { title: "Derry", kind: "Place", href: "/places/derry" }];
  assert.equal(searchLibrary(records, " SHINING ")[0].href, "/characters/shining");
  assert.deepEqual(searchLibrary(records, "shining book").map(item => item.href), ["/works/the-shining"]);
  assert.deepEqual(searchLibrary(records, "  "), []);
  assert.deepEqual(searchLibrary(records, "not in the collection"), []);
});

test("reading-table choices have real covers from the active PostgreSQL view", async () => {
  const works = JSON.parse(await readFile(new URL("../catalogue-v2/public/site.json", import.meta.url), "utf8")).works;
  const editions = JSON.parse(await readFile(new URL("../catalogue-v2/public/site.json", import.meta.url), "utf8")).editions;
  for (const choice of readingSelections) {
    const work = works.find(item => item.title === choice.title);
    assert.ok(work, choice.title);
    assert.ok(editions.some(edition => edition.workId === work.id && edition.cover?.imageUrl.startsWith("/art/catalogue-v2/")), choice.title);
  }
});

test("the current horror entrance photograph stays below 150 kB", async () => {
  assert.ok((await stat(new URL("../public/art/library/town-after-dark-v1.webp", import.meta.url))).size < 150_000);
});
