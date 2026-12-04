import test from "node:test";
import assert from "node:assert/strict";
import {
  backup,
  csv,
  duplicate,
  newCard,
  restore,
  schedule,
  validate,
} from "../src/domain.ts";
test("all boxes and ratings use destination interval and cap", () => {
  for (let b = 1; b <= 5; b++)
    for (const rating of ["Again", "Good", "Easy"] as const) {
      const next =
        rating === "Again" ? 1 : Math.min(5, b + (rating === "Good" ? 1 : 2));
      const result = schedule(b, rating, 0);
      assert.equal(result.box, next);
      assert.equal(
        Date.parse(result.dueAt),
        rating === "Again" ? 600000 : [1, 3, 7, 14, 30][next - 1] * 86400000,
      );
    }
});
test("duplicates ignore case and edge spaces, allow editing self", () => {
  const c = newCard("Heap");
  assert.equal(duplicate([c], " heap "), c);
  assert.equal(duplicate([c], "HEAP", c.id), undefined);
});
test("rejects malformed cards and backups", () => {
  const c = newCard("Heap");
  for (const change of [
    { term: " " },
    { box: 0 },
    { tags: [1] },
    { dueAt: "tomorrow" },
    { favorite: "yes" },
  ])
    assert.throws(() => validate({ ...c, ...change }));
  for (const data of ["?", "{}", backup([c, c])])
    assert.throws(() => restore(data));
});
test("backup preserves every field and review state", () => {
  const c = {
    ...newCard("Heap"),
    ...schedule(2, "Easy", 1000),
    favorite: true,
    tags: ["DSA"],
  };
  assert.deepEqual(restore(backup([c])), [c]);
});
test("CSV escapes quotes, line breaks and spreadsheet formulas", () => {
  const data = csv([{ ...newCard("=1+2"), example: '"a",\nb' }]);
  assert.ok(data.includes('"\'=1+2"'));
  assert.ok(data.includes('"""a"",\nb"'));
});
