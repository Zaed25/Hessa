import { describe, expect, it } from "vitest";
import { familyRecipients, noticesForPage, NOTICE_PAGE, others, unreadCount } from "./notice";

describe("familyRecipients (CLAUDE.md, PRD §20)", () => {
  it("a child without an account: the guardian only", () => {
    expect(familyRecipients({ id: "s1", guardianId: "g1", hasAccount: false })).toEqual(["g1"]);
  });
  it("a student with an account and a linked guardian: both, so a minor's news never reaches the minor alone", () => {
    expect(familyRecipients({ id: "s1", guardianId: "g1", hasAccount: true })).toEqual(["g1", "s1"]);
  });
  it("a student with no guardian linked: the student", () => {
    expect(familyRecipients({ id: "s1", guardianId: "", hasAccount: true })).toEqual(["s1"]);
  });
});

describe("others", () => {
  it("leaves out the person who acted", () => {
    expect(others(["g1", "s1"], "s1")).toEqual(["g1"]);
    expect(others(["g1", "s1"], undefined)).toEqual(["g1", "s1"]);
  });
});

describe("unread and paging", () => {
  const n = (at: number, seq = at) => ({ at, seq });
  it("counts what was written after the last one seen; everything when never opened", () => {
    expect(unreadCount([n(1), n(5), n(9)], 5)).toBe(1);
    expect(unreadCount([n(1), n(5)], undefined)).toBe(2);
  });
  it("goes by order of writing, so notices at the same time still count", () => {
    expect(unreadCount([n(100, 1), n(100, 2), n(100, 3)], 1)).toBe(2);
    expect(noticesForPage([n(100, 1), n(100, 3), n(100, 2)]).map((x) => x.seq)).toEqual([3, 2, 1]);
  });
  it("shows the newest first, at most a page", () => {
    const many = Array.from({ length: NOTICE_PAGE + 5 }, (_, i) => n(i));
    expect(noticesForPage([n(9, 1), n(5, 2)]).map((x) => x.seq)).toEqual([2, 1]); // by writing, even if the clock went back
    const page = noticesForPage(many);
    expect(page.length).toBe(NOTICE_PAGE);
    expect(page[0]!.at).toBe(NOTICE_PAGE + 4);
  });
});
