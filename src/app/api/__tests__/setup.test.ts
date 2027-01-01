import { expect, it, vi } from "vitest";
import { getSession } from "@/lib/auth";
import { DELETE, GET, POST, PUT } from "../admin/setup/route";

vi.mock("@/lib/prisma", () => ({ default: {} }));
vi.mock("@/lib/auth", async (load) => ({
  ...await load<typeof import("@/lib/auth")>(),
  getSession: vi.fn(),
}));

const session = { id: "member", username: "member", email: "member@example.test", displayName: null };
const request = (body: unknown) => new Request("http://localhost/api/admin/setup", {
  method: "POST", body: JSON.stringify(body),
});

it.each([[null, 401], ["editor", 403]] as const)("protects all setup operations for role %s", async (role, status) => {
  vi.mocked(getSession).mockResolvedValue(role ? { ...session, role } : null);
  const results = await Promise.all([GET(), POST(request({})), PUT(request({})), DELETE()]);
  for (const response of results) expect(response.status).toBe(status);
});

it("rejects unknown presets, invalid module IDs and non-boolean sample requests", async () => {
  vi.mocked(getSession).mockResolvedValue({ ...session, role: "admin" });
  expect((await POST(request({ preview: { id: "unknown" } }))).status).toBe(400);
  expect((await POST(request({ preview: { id: "wiki" }, samples: "false" }))).status).toBe(400);
  expect((await POST(request({ preview: { id: "wiki" }, mode: "replace" }))).status).toBe(400);
  expect((await PUT(request({ enabled: ["api", "unknown"] }))).status).toBe(400);
});
