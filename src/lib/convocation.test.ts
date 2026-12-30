// @vitest-environment node
import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { convocationFacts, convocationName, convocationObjectives, generateConvocation, type Convocation } from "./convocation";

const convocation: Convocation = {
  id: "1", courseId: "c", learnerId: "l", convokedAt: "2026-12-30T10:00:00Z", acknowledgedAt: null,
  record: {
    organizationName: "Institut Horizon", learnerName: "Yann Le Gall", learnerLastName: "Le Gall", courseTitle: "Cybersécurité 😀",
    objectives: "Repérer un courriel piégé\n\n Signaler un incident ", plannedMinutes: 60, dueDays: 30,
  },
};

describe("convocation", () => {
  it("annonce le nom, le délai et les objectifs", () => {
    expect(convocationName(convocation.record)).toBe("LE GALL Yann");
    expect(convocationFacts(convocation.record)[1]![1]).toContain("30 jours");
    expect(convocationFacts({ ...convocation.record, dueDays: null })[1]![1]).toBe("Sans date limite");
    expect(convocationObjectives(convocation.record)).toEqual(["Repérer un courriel piégé", "Signaler un incident"]);
  });
  it("génère un PDF d'une page", async () => {
    const bytes = await generateConvocation({ ...convocation, acknowledgedAt: "2026-12-31T08:00:00Z" });
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
  });
});
