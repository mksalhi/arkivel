import { expect, it } from "vitest";
import { compareRevisions } from "../revision-diff";

it("keeps a small edit precise in a long article", () => {
  const intro = "word ".repeat(600);
  expect(compareRevisions(intro + "old text", intro + "new text", true)).toEqual([
    [0, intro], [1, "old"], [-1, "new"], [0, " text"],
  ]);
});

it.each([false, true])("groups long rewrites without losing either version (inline %s)", (inline) => {
  const before = Array(600).fill("old").join("\n");
  const after = Array(600).fill("new").join("\n");
  expect(compareRevisions(`<pre>${before}</pre>`, `<pre>${after}</pre>`, inline)).toEqual([
    [1, before], [-1, after],
  ]);
});

it("distinguishes oversized comparisons from identical revisions", () => {
  const large = "a".repeat(150_000);
  expect(compareRevisions(large, large + "b", true)).toBeNull();
  expect(compareRevisions(large, large, true)).toEqual([]);
});
