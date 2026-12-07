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
    body: JSON.stringify({ organization_id: organization, title: TITLE }),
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

  it("la recherche retrouve un passage, dans le seul organisme de la personne", async () => {
    const admin = await signIn("admin@horizon.test");
    const [doc] = (await (await fetch(`${url}/rest/v1/knowledge_documents?title=eq.${encodeURIComponent(TITLE)}&select=id`, { headers: headers(admin) })).json()) as { id: string }[];
    const insert = await fetch(`${url}/rest/v1/knowledge_passages`, {
      method: "POST",
      headers: headers(admin),
      body: JSON.stringify({ organization_id: ORG, document_id: doc!.id, position: 1, content: "Quatre jours pour un mariage : zorglubien." }),
    });
    expect(insert.ok).toBe(true);

    const search = async (email: string) =>
      (await (await fetch(`${url}/rest/v1/rpc/search_knowledge`, {
        method: "POST",
        headers: headers(await signIn(email)),
        body: JSON.stringify({ p_query: "zorglubien absent-ailleurs", p_limit: 5 }),
      })).json()) as { source: string }[];

    expect((await search("apprenant@horizon.test")).map((r) => r.source)).toEqual([TITLE]);
    expect(await search("apprenant@lumiere.test")).toEqual([]);
  });
});
