// Documents de l'assistant : isolés par organisme, modifiables par l'administrateur seul.
// Lancer avec : npm run test:isolation   (nécessite 0013_knowledge.sql appliqué)
import { afterAll, describe, expect, it } from "vitest";
import { signIn } from "./auth-helper";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const ORG = "a0000000-0000-4000-8000-000000000001";
const TITLE = "Document de test automatique";

const headers = (token: string) => ({ apikey: anonKey!, Authorization: `Bearer ${token}`, "Content-Type": "application/json", Prefer: "return=representation" });
const add = async (email: string, organization = ORG) =>
  fetch(`${url}/rest/v1/knowledge_documents`, {
    method: "POST",
    headers: headers(await signIn(email)),
    body: JSON.stringify({ organization_id: organization, title: TITLE, body: "contenu" }),
  });
const read = async (email: string) =>
  (await (await fetch(`${url}/rest/v1/knowledge_documents?title=eq.${encodeURIComponent(TITLE)}&select=id`, { headers: headers(await signIn(email)) })).json()) as unknown[];

describe.skipIf(!url || !anonKey)("documents de l'assistant (base réelle)", () => {
  afterAll(async () => {
    await fetch(`${url}/rest/v1/knowledge_documents?title=eq.${encodeURIComponent(TITLE)}`, { method: "DELETE", headers: headers(await signIn("admin@horizon.test")) });
  });

  it("seul l'administrateur de l'organisme ajoute un document", async () => {
    expect((await add("formateur@horizon.test")).ok).toBe(false);
    expect((await add("apprenant@horizon.test")).ok).toBe(false);
    expect((await add("admin@lumiere.test")).ok).toBe(false);
    expect((await add("admin@horizon.test")).ok).toBe(true);
  });

  it("lisible par les membres de l'organisme, invisible pour un autre", async () => {
    expect(await read("apprenant@horizon.test")).toHaveLength(1);
    expect(await read("apprenant@lumiere.test")).toEqual([]);
  });
});
