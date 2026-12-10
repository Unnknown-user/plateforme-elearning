import { describe, expect, it } from "vitest";
import { activeReminders, coursesToRemind, describeJob, newTeamMembers } from "./team";

const now = new Date("2026-12-10T10:00:00Z");
const member = (id: string, assignedAt: string | null) => ({ id, assignedAt });

describe("notification de rattachement au manager", () => {
  it("signale les rattachements récents, du plus récent au plus ancien", () => {
    const list = [member("ancien", "2026-12-01T10:00:00Z"), member("hier", "2026-12-09T10:00:00Z"), member("jamais", null)];
    expect(newTeamMembers(list, now).map((m) => m.id)).toEqual(["hier", "ancien"]);
  });

  it("ne signale plus un rattachement de plus de 14 jours ni un rattachement sans date", () => {
    const list = [member("vieux", "2026-11-20T10:00:00Z"), member("sans-date", null)];
    expect(newTeamMembers(list, now)).toEqual([]);
  });
});

describe("relance d'un parcours", () => {
  const courses = [
    { courseId: "a", status: "not_started" as const },
    { courseId: "b", status: "in_progress" as const },
    { courseId: "c", status: "completed" as const },
  ];

  it("relance les parcours non terminés, sauf ceux déjà relancés récemment", () => {
    expect(coursesToRemind(courses, new Set())).toEqual(["a", "b"]);
    expect(coursesToRemind(courses, new Set(["a"]))).toEqual(["b"]);
  });

  it("limite la relance au parcours demandé, jamais un parcours terminé", () => {
    expect(coursesToRemind(courses, new Set(), "b")).toEqual(["b"]);
    expect(coursesToRemind(courses, new Set(), "c")).toEqual([]);
    expect(coursesToRemind(courses, new Set(), "inconnu")).toEqual([]);
  });

  it("montre à l'apprenant la relance la plus récente de chaque parcours encore à faire", () => {
    const list = [
      { courseId: "a", senderName: "Manager", createdAt: "2026-12-05T10:00:00Z" },
      { courseId: "a", senderName: "Manager", createdAt: "2026-12-09T10:00:00Z" },
      { courseId: "b", senderName: "Manager", createdAt: "2026-11-01T10:00:00Z" }, // trop ancienne
      { courseId: "c", senderName: "Manager", createdAt: "2026-12-09T10:00:00Z" }, // parcours terminé
    ];
    const shown = activeReminders(list, new Set(["a", "b"]), now);
    expect(shown).toHaveLength(1);
    expect(shown[0]!.createdAt).toBe("2026-12-09T10:00:00Z");
  });
});

describe("fonction et service", () => {
  it("assemble ce qui est renseigné", () => {
    expect(describeJob({ jobTitle: "Comptable", department: "Finance" })).toBe("Comptable · Finance");
    expect(describeJob({ jobTitle: null, department: "Finance" })).toBe("Finance");
    expect(describeJob({ jobTitle: null, department: null })).toBe("");
  });
});
