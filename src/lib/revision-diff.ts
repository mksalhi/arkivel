import { diff, type DiffEntry } from "node:util";
import { revisionText } from "./utils";

export function compareRevisions(before: string, after: string, inline: boolean): DiffEntry[] | null {
  if (before === after) return [];
  if (before.length + after.length > 256_000) return null;

  const a = revisionText(before);
  const b = revisionText(after);
  if (a === b) return [];

  const split = inline ? /(\s+)/ : "\n";
  const join = inline ? "" : "\n";
  const left = a.split(split);
  const right = b.split(split);
  const common = Math.min(left.length, right.length);
  let start = 0;
  let end = 0;
  while (start < common && left[start] === right[start]) start++;
  while (end < common - start && left.at(-end - 1) === right.at(-end - 1)) end++;

  const removed = left.slice(start, left.length - end);
  const added = right.slice(start, right.length - end);
  const changes: DiffEntry[] = [];
  if (start) changes.push([0, left.slice(0, start).join(join)]);
  // Myers can use quadratic memory. Show large rewrites as a single replacement.
  if (removed.length + added.length > 512) {
    if (removed.length) changes.push([1, removed.join(join)]);
    if (added.length) changes.push([-1, added.join(join)]);
  } else {
    for (const [op, text] of diff(removed, added)) {
      const previous = changes.at(-1);
      if (inline && previous?.[0] === op) previous[1] += text;
      else changes.push([op, text]);
    }
  }
  if (end) changes.push([0, left.slice(-end).join(join)]);
  return changes;
}
