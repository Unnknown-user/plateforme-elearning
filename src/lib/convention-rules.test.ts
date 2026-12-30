import { describe, expect, it } from "vitest";
import { conventionsFor, validateConvention } from "./convention-rules";

const courseId = "c1000000-0000-4000-8000-000000000001";

describe("conventions", () => {
  it("exige un intitulé et un parcours, la date reste facultative", () => {
    expect(validateConvention({ title: " Convention 2026 ", courseId, signedOn: "" })).toEqual({ ok: true, value: { title: "Convention 2026", courseId, signedOn: null } });
    expect(validateConvention({ title: "", courseId, signedOn: "" }).ok).toBe(false);
    expect(validateConvention({ title: "x", courseId: "", signedOn: "" }).ok).toBe(false);
    expect(validateConvention({ title: "x", courseId, signedOn: "12/03/2026" }).ok).toBe(false);
  });
  it("retient les conventions du parcours qui concernent la personne", () => {
    const all = { courseId: "a", learnerIds: [] };
    const mine = { courseId: "a", learnerIds: ["moi"] };
    const other = { courseId: "a", learnerIds: ["autre"] };
    const elsewhere = { courseId: "b", learnerIds: [] };
    expect(conventionsFor([all, mine, other, elsewhere], "a", "moi")).toEqual([all, mine]);
  });
});
