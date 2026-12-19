import { describe, expect, it } from "vitest";
import { computeDeadline, deadlineLabel, parseDueDays } from "./deadlines";

const base = { dueDays: 30, dueSetAt: "2026-01-01T09:00:00Z", enrolledAt: "2026-12-01T09:00:00Z", completed: false };
const on = (day: string) => new Date(`${day}T10:00:00Z`);

describe("date limite d'un parcours", () => {
  it("court depuis l'inscription et passe de « à venir » à « bientôt » puis « en retard »", () => {
    expect(computeDeadline(base, on("2026-12-10"))).toEqual({ dueOn: "2026-12-31", daysLeft: 21, state: "ok" });
    expect(computeDeadline(base, on("2026-12-24"))?.state).toBe("soon");
    expect(computeDeadline(base, on("2026-12-31"))?.state).toBe("soon"); // le jour même n'est pas en retard
    expect(computeDeadline(base, on("2027-01-01"))?.state).toBe("overdue");
  });

  it("court depuis le jour où le délai a été fixé pour les personnes déjà inscrites", () => {
    const late = { ...base, enrolledAt: "2026-01-05T09:00:00Z", dueSetAt: "2026-12-01T09:00:00Z" };
    expect(computeDeadline(late, on("2026-12-10"))?.dueOn).toBe("2026-12-31");
  });

  it("compte les jours à l'heure de Paris", () => {
    // 23 h 30 UTC le 30 novembre = 1er décembre à Paris.
    expect(computeDeadline({ ...base, enrolledAt: "2026-11-30T23:30:00Z" }, on("2026-12-10"))?.dueOn).toBe("2026-12-31");
  });

  it("ne s'applique ni sans délai ni à un parcours terminé", () => {
    expect(computeDeadline({ ...base, dueDays: null }, on("2027-06-01"))).toBeNull();
    expect(computeDeadline({ ...base, completed: true }, on("2027-06-01"))).toBeNull();
  });

  it("produit un texte lisible", () => {
    expect(deadlineLabel(computeDeadline(base, on("2026-12-30")))).toBe("Plus que 1 jour (le 31/12/2026)");
    expect(deadlineLabel(computeDeadline(base, on("2027-01-05")))).toBe("En retard (échéance le 31/12/2026)");
    expect(deadlineLabel(null)).toBe("");
  });
});

describe("saisie du délai", () => {
  it("accepte un champ vide (pas de date limite) et refuse les valeurs hors limites", () => {
    expect(parseDueDays("")).toEqual({ ok: true, value: null });
    expect(parseDueDays("30")).toEqual({ ok: true, value: 30 });
    for (const bad of ["0", "-3", "731", "1.5", "abc"]) expect(parseDueDays(bad).ok).toBe(false);
  });
});
