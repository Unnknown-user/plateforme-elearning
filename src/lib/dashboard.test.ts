import { describe, expect, it } from "vitest";
import { completionRate, courseStats, nextCourse, setupSteps, toRemind } from "./dashboard";
import type { TrackingStatus } from "./tracking";

const row = (learner: string, course: string, status: TrackingStatus, lastActivityAt: string | null = null) => ({
  learner: { id: learner },
  course: { id: course, title: course },
  tracking: {
    status, percent: 0, doneContents: 0, totalContents: 1, passedQuizzes: 0, totalQuizzes: 0, averageBestScore: null,
    attemptsCount: 0, timeSeconds: 0, startedAt: lastActivityAt, lastActivityAt, completedAt: null,
  },
});

const now = new Date("2026-12-07T12:00:00Z");

describe("tableau de bord", () => {
  const rows = [
    row("a", "Sécurité", "completed", "2026-11-01T10:00:00Z"),
    row("b", "Sécurité", "in_progress", "2026-12-05T10:00:00Z"),
    row("c", "Sécurité", "not_started"),
    row("a", "Accueil", "in_progress", "2026-10-01T10:00:00Z"),
  ];

  it("taux de complétion, sans division par zéro", () => {
    expect(completionRate(rows)).toBe(25);
    expect(completionRate([])).toBe(0);
  });

  it("relance les non commencés puis les inactifs depuis plus de 14 jours", () => {
    expect(toRemind(rows, now).map((r) => `${r.learner.id}:${r.course.id}`)).toEqual(["c:Sécurité", "a:Accueil"]);
  });

  it("classe les parcours par nombre d'inscrits", () => {
    expect(courseStats(rows).map((c) => [c.title, c.enrolled, c.completed, c.rate])).toEqual([
      ["Sécurité", 3, 1, 33],
      ["Accueil", 1, 0, 0],
    ]);
  });

  it("propose la formation entamée le plus récemment, sinon une à commencer", () => {
    expect(nextCourse(rows)?.course.title).toBe("Sécurité");
    expect(nextCourse([rows[0]!, rows[2]!])?.tracking.status).toBe("not_started");
    expect(nextCourse([rows[0]!])).toBeNull();
  });

  it("coche les étapes de démarrage réalisées", () => {
    expect(setupSteps({ branded: false, courses: 2, learners: 1, enrollments: 0 }).map((s) => s.done)).toEqual([false, true, true, false]);
  });
});
