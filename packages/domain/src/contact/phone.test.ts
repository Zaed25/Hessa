import { describe, expect, it } from "vitest";
import { phonesShared, telUri } from "./phone";

describe("phone numbers show on agreement (PRD §19.6)", () => {
  it("stay hidden while a request or offer is only being discussed", () => {
    expect(phonesShared({ trialStatuses: ["pending", "countered", "declined"], planStatuses: ["offered", "declined"] })).toBe(false);
  });
  it("show after a confirmed first lesson", () => {
    expect(phonesShared({ trialStatuses: ["confirmed"], planStatuses: [] })).toBe(true);
  });
  it("show for an accepted plan, and stay after it ends", () => {
    expect(phonesShared({ trialStatuses: [], planStatuses: ["active"] })).toBe(true);
    expect(phonesShared({ trialStatuses: [], planStatuses: ["ended"] })).toBe(true);
  });
});

describe("telUri", () => {
  it("keeps digits and a leading plus only", () => {
    expect(telUri("0944 111 001")).toBe("tel:0944111001");
    expect(telUri("+963 944-111-001")).toBe("tel:+963944111001");
    expect(telUri("٠٩٤٤١١١٠٠١")).toBe("tel:0944111001");
    expect(telUri("۰۹۴۴۱۱۱۰۰۱")).toBe("tel:0944111001");
    expect(telUri("0944+111")).toBe("tel:0944111");
    expect(telUri("")).toBe("tel:");
  });
});
