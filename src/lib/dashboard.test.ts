import { describe, expect, it } from "vitest";
import type { Deadline } from "./deadlines";
import { completionRate, courseBreakdown, courseStats, nextCourse, setupSteps, toRemind } from "./dashboard";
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

  it("signale à l'apprenant les parcours non commencés et les attestations disponibles", async () => {
    const { learnerNotices } = await import("./dashboard");
    const { newCourses, documents } = learnerNotices(rows);
    expect(newCourses.map((r) => r.learner.id)).toEqual(["c"]);
    expect(documents.map((r) => r.learner.id)).toEqual(["a"]);
  });

  it("coche les étapes de démarrage réalisées", () => {
    expect(setupSteps({ branded: false, courses: 2, learners: 1, enrollments: 0 }).map((s) => s.done)).toEqual([false, true, true, false]);
  });
});

describe("suivi regroupé par personne", () => {
  it("résume les parcours de chacun en gardant l'ordre reçu", async () => {
    const { groupByLearner } = await import("./dashboard");
    const done = row("a", "X", "completed", "2026-11-01T10:00:00Z");
    done.tracking.percent = 100;
    done.tracking.timeSeconds = 60;
    const started = row("a", "Y", "in_progress", "2026-12-01T10:00:00Z");
    started.tracking.percent = 25;
    started.tracking.timeSeconds = 30;
    const [a, b] = groupByLearner([done, started, row("b", "X", "not_started")]);
    expect(a).toMatchObject({ learnerId: "a", completed: 1, inProgress: 1, notStarted: 0, percent: 63, timeSeconds: 90, lastActivityAt: "2026-12-01T10:00:00Z" });
    expect(b).toMatchObject({ learnerId: "b", notStarted: 1, percent: 0, lastActivityAt: null });
  });
});

describe("à relancer : retards", () => {
  it("place les parcours en retard en tête, même avec une activité récente", () => {
    const now = new Date("2026-12-13T10:00:00Z");
    const late: Deadline = { dueOn: "2026-12-01", daysLeft: -12, state: "overdue" };
    const row = (id: string, status: "not_started" | "in_progress", deadline: Deadline) => ({
      learner: { id },
      course: { id: "c", title: "C" },
      deadline,
      tracking: { status, lastActivityAt: status === "in_progress" ? "2026-12-12T10:00:00Z" : null } as never,
    });
    const list = [row("jamais", "not_started", null), row("retard", "in_progress", late), row("actif", "in_progress", null)];
    expect(toRemind(list, now).map((r) => r.learner.id)).toEqual(["retard", "jamais"]);
  });
});

describe("répartition par parcours", () => {
  const late: Deadline = { dueOn: "2026-12-01", daysLeft: -3, state: "overdue" };
  const r = (course: string, status: TrackingStatus, deadline: Deadline = null) => ({ ...row("x", course, status), deadline });

  it("compte les états et met les parcours en retard en premier", () => {
    const list = [r("Accueil", "completed"), r("Accueil", "in_progress"), r("Cyber", "not_started", late), r("Cyber", "in_progress")];
    const result = courseBreakdown(list);
    expect(result.map((c) => c.id)).toEqual(["Cyber", "Accueil"]);
    expect(result[0]).toMatchObject({ total: 2, completed: 0, inProgress: 1, notStarted: 1, overdue: 1 });
    expect(result[1]).toMatchObject({ total: 2, completed: 1, inProgress: 1, notStarted: 0, overdue: 0 });
  });

  it("ne renvoie rien sans inscription", () => {
    expect(courseBreakdown([])).toEqual([]);
  });
});
