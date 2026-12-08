import { describe, expect, it } from "vitest";
import { homeOf, isPublicPath, withQuery } from "./paths";

const rana = { role: "guardian" as const, userId: "g-rana" };

describe("where sign-in leads", () => {
  it("goes back to the page that asked for it", () => {
    expect(homeOf(rana, "/join/habc")).toBe("/join/habc");
    expect(homeOf(rana, "/requests")).toBe("/requests");
  });
  it("never leaves the app, and falls back to the person's home", () => {
    expect(homeOf(rana, "//evil.example")).toBe("/children");
    expect(homeOf(rana, "https://evil.example")).toBe("/children");
    expect(homeOf({ role: "teacher", userId: "t-samer" })).toBe("/day");
  });
  it("leaves only the door, invite links and the demo panel open", () => {
    expect(["/welcome", "/join/habc", "/demo"].every(isPublicPath)).toBe(true);
    expect(["/", "/children", "/ledger/t/s", "/join/a/b"].some(isPublicPath)).toBe(false);
  });
});

describe("remembering the page", () => {
  it("keeps the query but not the route's own id", () => {
    expect(withQuery("/teacher/t-samer", { id: "t-samer", childId: "s-salma" })).toBe("/teacher/t-samer?childId=s-salma");
    expect(withQuery("/requests", {})).toBe("/requests");
  });
});
