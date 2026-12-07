// Les clés API des organismes ne sont lisibles par personne depuis le navigateur.
// Lancer avec : npm run test:isolation   (nécessite 0012_ai.sql appliqué)
import { describe, expect, it } from "vitest";
import { signIn } from "./auth-helper";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const headers = (token: string) => ({ apikey: anonKey!, Authorization: `Bearer ${token}`, "Content-Type": "application/json" });

describe.skipIf(!url || !anonKey)("clés API des organismes (base réelle)", () => {
  it("même un administrateur ne peut ni lire ni écrire la table", async () => {
    const token = await signIn("admin@horizon.test");
    const read = await fetch(`${url}/rest/v1/organization_ai_settings?select=*`, { headers: headers(token) });
    expect(read.status).toBe(200);
    expect(await read.json()).toEqual([]);

    const write = await fetch(`${url}/rest/v1/organization_ai_settings`, {
      method: "POST",
      headers: headers(token),
      body: JSON.stringify({ organization_id: "a0000000-0000-4000-8000-000000000001", encrypted_key: "x", key_hint: "x" }),
    });
    expect(write.ok).toBe(false);
  });
});
