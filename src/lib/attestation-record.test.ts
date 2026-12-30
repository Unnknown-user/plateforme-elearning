// @vitest-environment node
import { describe, expect, it } from "vitest";
import { fingerprint, type AttestationRecord } from "./attestation-record";

const record: AttestationRecord = {
  organizationName: "Institut Horizon", activityNumber: null, signatoryName: null, signatoryTitle: null,
  learnerName: "FONTAINE Léa", courseTitle: "Cybersécurité", plannedMinutes: 60, timeSeconds: 1200,
  startedAt: null, completedAt: "2026-12-01T10:00:00Z", objectives: ["Repérer un courriel piégé"], quizResults: [{ title: "Quiz", bestScore: 100 }],
};

describe("empreinte d'attestation", () => {
  it("ne dépend pas de l'ordre des champs", () => {
    const reordered = Object.fromEntries(Object.entries(record).reverse()) as AttestationRecord;
    expect(fingerprint(reordered)).toBe(fingerprint(record));
  });
  it("change dès que le contenu change", () => {
    expect(fingerprint({ ...record, quizResults: [{ title: "Quiz", bestScore: 99 }] })).not.toBe(fingerprint(record));
    expect(fingerprint(record)).toMatch(/^[0-9a-f]{64}$/);
  });
});
