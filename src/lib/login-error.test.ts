import { describe, expect, it } from "vitest";
import { loginErrorMessage } from "./login-error";

describe("message d'échec de connexion", () => {
  it("reste vague pour de mauvais identifiants", () => {
    expect(loginErrorMessage({ code: "invalid_credentials", status: 400 })).toBe("E-mail ou mot de passe incorrect.");
  });
  it("signale une clé refusée ou un service injoignable", () => {
    expect(loginErrorMessage({ status: 401 })).toContain("erreur 401");
    expect(loginErrorMessage({ status: 0 })).toContain("pas de réponse");
  });
  it("signale le trop grand nombre d'essais", () => {
    expect(loginErrorMessage({ status: 429 })).toContain("Trop d'essais");
  });
});
