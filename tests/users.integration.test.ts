// Les comptes ne se créent et ne se modifient jamais directement depuis le navigateur.
// Lancer avec : npm run test:isolation
import { describe, expect, it } from "vitest";
import { signIn } from "./auth-helper";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const ORG = "a0000000-0000-4000-8000-000000000001";
const LEARNER = "a1000000-0000-4000-8000-000000000003";

const headers = (token: string) => ({
  apikey: anonKey!,
  Authorization: `Bearer ${token}`,
  "Content-Type": "application/json",
  Prefer: "return=representation",
});

describe.skipIf(!url || !anonKey)("comptes : aucune création ni élévation de droits directe (base réelle)", () => {
  it("même un administrateur ne peut pas insérer un profil sans passer par le serveur", async () => {
    const res = await fetch(`${url}/rest/v1/profiles`, {
      method: "POST",
      headers: headers(await signIn("admin@horizon.test")),
      body: JSON.stringify({ id: "00000000-0000-4000-8000-0000000000ff", organization_id: ORG, role: "admin", full_name: "Intrus" }),
    });
    expect(res.ok).toBe(false);
  });

  it("un apprenant ne peut pas se donner le rôle d'administrateur", async () => {
    const res = await fetch(`${url}/rest/v1/profiles?id=eq.${LEARNER}`, {
      method: "PATCH",
      headers: headers(await signIn("apprenant@horizon.test")),
      body: JSON.stringify({ role: "admin" }),
    });
    expect(res.ok ? await res.json() : []).toEqual([]);
  });
});
