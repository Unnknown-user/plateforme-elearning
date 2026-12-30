// Isolation RÉELLE des preuves de formation et des réglages ajoutés depuis l'étape 13.
// Lancer avec : npm run test:isolation. N'écrit qu'une convention temporaire, supprimée à la fin.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { signIn } from "./auth-helper";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const ORG_HORIZON = "a0000000-0000-4000-8000-000000000001";
const PDF = "%PDF-1.4\n% fichier fictif de test\n%%EOF";
const path = `${ORG_HORIZON}/test-isolation-${Date.now()}.pdf`;

type Row = Record<string, unknown>;

function call(route: string, token: string | null, init: RequestInit = {}) {
  return fetch(`${url}${route}`, {
    ...init,
    headers: { apikey: anonKey!, Authorization: `Bearer ${token ?? anonKey}`, "Content-Type": "application/json", Prefer: "return=representation", ...init.headers },
  });
}

/** Lignes visibles ; un refus explicite compte comme « rien ». */
async function visible(route: string, token: string | null, init?: RequestInit): Promise<Row[]> {
  const res = await call(route, token, init);
  if (!res.ok) return [];
  const body = (await res.json()) as Row[] | null;
  return Array.isArray(body) ? body : [];
}

const read = (table: string, token: string | null, query = "select=*") => visible(`/rest/v1/${table}?${query}`, token);
const rpc = (name: string, token: string | null, args: Row) => call(`/rest/v1/rpc/${name}`, token, { method: "POST", body: JSON.stringify(args) });
const upload = (token: string, file: string) =>
  call(`/storage/v1/object/conventions/${file}`, token, { method: "POST", body: PDF, headers: { "Content-Type": "application/pdf" } });

describe.skipIf(!url || !anonKey)("isolation des preuves de formation (base réelle)", () => {
  let admin = "", trainer = "", learner = "", otherAdmin = "", otherTrainer = "";
  let conventionId = "", courseId = "";

  beforeAll(async () => {
    admin = await signIn("admin@horizon.test");
    trainer = await signIn("formateur@horizon.test");
    learner = await signIn("apprenant@horizon.test");
    otherAdmin = await signIn("admin@lumiere.test");
    otherTrainer = await signIn("formateur@lumiere.test");

    courseId = (await read("courses", admin, "select=id&limit=1"))[0]!.id as string;
    expect((await upload(admin, path)).ok).toBe(true);
    const created = await visible("/rest/v1/conventions", admin, {
      method: "POST",
      body: JSON.stringify({ organization_id: ORG_HORIZON, course_id: courseId, course_title: "Test", title: "Test d'isolation", file_path: path }),
    });
    conventionId = created[0]!.id as string;
  });

  afterAll(async () => {
    if (conventionId) await call(`/rest/v1/conventions?id=eq.${conventionId}`, admin, { method: "DELETE" });
    await call("/storage/v1/object/conventions", admin, { method: "DELETE", body: JSON.stringify({ prefixes: [path] }) });
  });

  it("un visiteur non connecté ne lit aucune preuve", async () => {
    for (const table of ["convocations", "attestation_register", "conventions", "course_evaluations", "reminders"]) {
      expect(await read(table, null), table).toEqual([]);
    }
  });

  it("un autre organisme ne voit ni les convocations, ni le registre, ni les conventions", async () => {
    for (const table of ["convocations", "attestation_register", "conventions"]) {
      // Horizon doit avoir des lignes, sinon le test ne prouverait rien.
      expect((await read(table, admin)).length, table).toBeGreaterThan(0);
      for (const token of [otherAdmin, otherTrainer]) {
        expect((await read(table, token)).filter((r) => r.organization_id === ORG_HORIZON), table).toEqual([]);
      }
    }
  });

  it("l'apprenant ne voit que ses convocations ; registre et conventions lui sont fermés, comme au formateur", async () => {
    const own = await read("convocations", learner);
    expect(new Set(own.map((r) => r.learner_id)).size).toBeLessThanOrEqual(1);
    for (const table of ["attestation_register", "conventions"]) {
      expect(await read(table, learner), table).toEqual([]);
      expect(await read(table, trainer), table).toEqual([]);
    }
  });

  it("le personnel ne lit jamais les réponses nominatives des évaluations", async () => {
    for (const token of [admin, trainer, otherAdmin]) expect(await read("course_evaluations", token)).toEqual([]);
  });

  it("un autre organisme n'obtient aucun résultat d'évaluation d'un parcours d'Horizon", async () => {
    for (const course of await read("courses", admin, "select=id")) {
      for (const name of ["evaluation_comments", "evaluation_issues"]) {
        expect(await visible(`/rest/v1/rpc/${name}`, otherAdmin, { method: "POST", body: JSON.stringify({ p_course: course.id }) })).toEqual([]);
      }
      const stats = await visible("/rest/v1/rpc/evaluation_stats", otherAdmin, { method: "POST", body: JSON.stringify({ p_course: course.id }) });
      expect(Number(stats[0]?.responses ?? 0)).toBe(0);
    }
  });

  it("l'export des évaluations reste dans l'organisme et fermé à l'apprenant", async () => {
    const mine = new Set((await read("courses", otherAdmin, "select=id")).map((c) => c.id));
    const rows = await visible("/rest/v1/rpc/evaluation_rows", otherAdmin, { method: "POST", body: "{}" });
    expect(rows.every((r) => mine.has(r.course_id))).toBe(true);
    expect(await visible("/rest/v1/rpc/evaluation_rows", learner, { method: "POST", body: "{}" })).toEqual([]);
  });

  it("personne ne réécrit une convocation ou le registre, ni ne fabrique un numéro", async () => {
    for (const table of ["convocations", "attestation_register"]) {
      const [row] = await read(table, admin);
      const res = await call(`/rest/v1/${table}?id=eq.${row!.id}`, admin, { method: "PATCH", body: JSON.stringify({ record: {} }) });
      expect(res.ok, table).toBe(false);
      expect((await call(`/rest/v1/${table}?id=eq.${row!.id}`, admin, { method: "DELETE" })).ok, table).toBe(false);
    }
    const forged = await rpc("register_attestation", admin, { p_org: ORG_HORIZON, p_course: courseId, p_learner: courseId, p_record: {}, p_fingerprint: "0".repeat(64) });
    expect(forged.ok).toBe(false);
  });

  it("un autre compte ne peut pas confirmer la réception d'une convocation à la place de l'apprenant", async () => {
    const pending = (await read("convocations", admin)).find((r) => r.acknowledged_at === null);
    if (!pending) return;
    for (const token of [admin, otherAdmin]) await rpc("acknowledge_convocation", token, { p_id: pending.id });
    expect((await read("convocations", admin, `select=acknowledged_at&id=eq.${pending.id}`))[0]!.acknowledged_at).toBeNull();
  });

  it("le fichier d'une convention n'est lisible et déposable que par l'administrateur de l'organisme", async () => {
    const download = (token: string | null) => call(`/storage/v1/object/authenticated/conventions/${path}`, token);
    expect((await download(admin)).ok).toBe(true);
    for (const token of [null, trainer, learner, otherAdmin]) expect((await download(token)).ok).toBe(false);
    expect((await upload(otherAdmin, `${ORG_HORIZON}/intrus.pdf`)).ok).toBe(false);
    expect((await upload(trainer, `${ORG_HORIZON}/intrus.pdf`)).ok).toBe(false);
  });

  it("l'image de signature n'est lisible et déposable que par l'administrateur (migration 0030)", async () => {
    const file = `${ORG_HORIZON}/signature-test-${Date.now()}.png`;
    const send = (token: string, name: string) =>
      call(`/storage/v1/object/course-files/${name}`, token, { method: "POST", body: "image fictive", headers: { "Content-Type": "image/png" } });
    const download = (token: string) => call(`/storage/v1/object/authenticated/course-files/${file}`, token);
    const cleanup = [file];
    try {
      expect((await send(admin, file)).ok).toBe(true);
      expect((await download(admin)).ok).toBe(true);
      for (const token of [learner, trainer, otherAdmin]) expect((await download(token)).ok).toBe(false);
      cleanup.push(`${ORG_HORIZON}/signature-intrus.png`);
      expect((await send(trainer, cleanup[1]!)).ok).toBe(false);
      await call("/storage/v1/object/course-files", trainer, { method: "DELETE", body: JSON.stringify({ prefixes: [file] }) });
      expect((await download(admin)).ok).toBe(true);
    } finally {
      await call("/storage/v1/object/course-files", admin, { method: "DELETE", body: JSON.stringify({ prefixes: cleanup }) });
    }
  });

  it("les réglages d'Horizon ne sont modifiables que par son administrateur ; l'option vidéo par personne", async () => {
    const route = `/rest/v1/organizations?id=eq.${ORG_HORIZON}`;
    const patch = (token: string, body: Row) => visible(route, token, { method: "PATCH", body: JSON.stringify(body) });
    for (const token of [trainer, learner, otherAdmin]) {
      expect(await patch(token, { trains_external_clients: true })).toEqual([]);
      expect(await patch(token, { welcome_text: "Texte piraté" })).toEqual([]);
    }
    const [before] = await read("organizations", admin, "select=video_upload_enabled");
    await patch(admin, { video_upload_enabled: !before!.video_upload_enabled });
    const [after] = await read("organizations", admin, "select=video_upload_enabled");
    expect(after!.video_upload_enabled).toBe(before!.video_upload_enabled);
  });
});
