import { DEFAULT_STUDENT_POLICY } from "@hessa/domain";
import { describe, expect, it } from "vitest";
import { createMemoryRepositories } from "./index";

describe("platform settings (round 4)", () => {
  it("start at the safe defaults and keep what the team sets", async () => {
    const { repos } = createMemoryRepositories();
    expect(await repos.platform.policy()).toEqual({ guardianLink: "before_booking", homeVisitApproval: "guardian" });
    await repos.platform.setPolicy({ ...DEFAULT_STUDENT_POLICY, guardianLink: "optional" });
    expect((await repos.platform.policy()).guardianLink).toBe("optional");
  });
});
