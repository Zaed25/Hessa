import { describe, expect, it } from "vitest";
import { canOpen, homeOf, isPublicPath, rolesOfPath, routeParamNames, withQuery } from "./paths";

const rana = { role: "guardian" as const, userId: "g-rana" };
const samer = { role: "teacher" as const, userId: "t-samer" };

describe("where sign-in leads", () => {
  it("goes back to the page that asked for it", () => {
    expect(homeOf(rana, "/join/habc")).toBe("/join/habc");
    expect(homeOf(rana, "/teacher/t-samer?childId=s-salma")).toBe("/teacher/t-samer?childId=s-salma");
    expect(homeOf(samer, "/ledger/t-samer/s-lian")).toBe("/ledger/t-samer/s-lian");
  });
  it("never leaves the app or walks paths", () => {
    for (const next of ["//evil.example", "https://evil.example", "/\\evil.example", "/a/../b", "/x\u0000", "/welcome", undefined]) {
      expect(homeOf(rana, next)).toBe("/children");
    }
  });
  it("sends a person home instead of to the other side's screen", () => {
    expect(homeOf(rana, "/student/s-lian")).toBe("/children");
    expect(homeOf(samer, "/children")).toBe("/day");
  });
  it("leaves only the door, invite links and the demo panel open", () => {
    expect(["/welcome", "/join/habc", "/demo"].every(isPublicPath)).toBe(true);
    expect(["/", "/children", "/ledger/t/s", "/join/a/b"].some(isPublicPath)).toBe(false);
  });
  it("knows which side each screen belongs to", () => {
    expect(rolesOfPath("/note/l-1")).toEqual(["teacher"]);
    expect(rolesOfPath("/notes/s-1")).toEqual(["guardian", "student"]);
    expect(rolesOfPath("/plans")).toEqual([]);
  });
  it("gives a student the family screens but not a parent's or a teacher's (PRD §20)", () => {
    expect(["/search", "/schedule", "/book/t-samer", "/my-guardian", "/plans"].every((p) => canOpen("student", p))).toBe(true);
    expect(["/children", "/child/new", "/day", "/student/s-1"].some((p) => canOpen("student", p))).toBe(false);
    expect(canOpen("guardian", "/my-guardian")).toBe(false);
    expect(homeOf({ role: "student", userId: "s-1" }, "/children")).toBe("/schedule");
  });
});

describe("remembering the page", () => {
  it("keeps the query but not the route's own params", () => {
    expect(withQuery("/teacher/t-samer", { id: "t-samer", childId: "s-salma" }, ["id"])).toBe("/teacher/t-samer?childId=s-salma");
    expect(withQuery("/teacher/t-x", { id: "t-x", tab: "t" }, ["id"])).toBe("/teacher/t-x?tab=t");
    expect(withQuery("/search", { grade: ["g9", "bac-sci"] }, [])).toBe("/search?grade=g9&grade=bac-sci");
    expect(withQuery("/requests", {}, [])).toBe("/requests");
  });
  it("reads param names from route segments", () => {
    expect(routeParamNames(["ledger", "[teacherId]", "[studentId]"])).toEqual(["teacherId", "studentId"]);
  });
});
