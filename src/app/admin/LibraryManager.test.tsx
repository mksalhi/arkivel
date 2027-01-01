import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import LibraryManager from "./LibraryManager";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

it.each([
  { kind: "space", endpoint: "/api/categories", fields: { description: "Field notes", coverImage: "https://example.org/cover.jpg" } },
  { kind: "tag", endpoint: "/api/tags", fields: { color: "#2a7" } },
] as const)("edits a nested $kind without losing its parent or type-specific fields", async ({ kind, endpoint, fields }) => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  const child = { id: "child", name: "Child", parentId: "root", _count: { articles: 1 }, ...fields };
  const entries = [{ id: "root", name: "Root", parentId: null, _count: { articles: 0 } }, child, { id: "leaf", parentId: "child", name: "Leaf", _count: { articles: 0 } }];
  const request = vi.fn<typeof fetch>().mockResolvedValue(Response.json(child));
  vi.stubGlobal("fetch", request);
  try {
    await act(async () => root.render(<LibraryManager kind={kind} entries={entries} />));
    const edit = container.querySelector<HTMLButtonElement>('[aria-label="edit Child"]');
    if (!edit) throw new Error("missing edit action");
    await act(async () => edit.click());
    expect(container.querySelector('option[value="leaf"]')).toBeNull();
    const name = container.querySelector<HTMLInputElement>('input[name="name"]');
    if (!name?.form) throw new Error("missing name field");
    name.value = "Renamed";
    const form = name.form;
    await act(async () => form.requestSubmit());
    const update = request.mock.calls.find(([, options]) => options?.method === "PUT");
    expect(update?.[0]).toBe(`${endpoint}/child`);
    expect(JSON.parse(String(update?.[1]?.body))).toEqual({ name: "Renamed", parentId: "root", ...fields });
  } finally {
    await act(async () => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  }
});
