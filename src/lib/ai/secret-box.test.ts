// @vitest-environment node
import { describe, expect, it } from "vitest";
import { decryptSecret, encryptSecret, looksLikeApiKey } from "./secret-box";

const secret = "une-cle-de-chiffrement-de-test-suffisamment-longue";
const fake = `sk-ant-${"x".repeat(40)}`;

describe("chiffrement des clés API", () => {
  it("relit ce qui a été chiffré, sans jamais le stocker en clair", () => {
    const encrypted = encryptSecret(fake, secret);
    expect(encrypted).not.toContain(fake);
    expect(decryptSecret(encrypted, secret)).toBe(fake);
    expect(encryptSecret(fake, secret)).not.toBe(encrypted); // vecteur aléatoire à chaque fois
  });

  it("refuse une mauvaise clé de chiffrement ou une valeur altérée", () => {
    const encrypted = encryptSecret(fake, secret);
    expect(() => decryptSecret(encrypted, "autre-cle-de-chiffrement")).toThrow();
    const [iv, tag, data] = encrypted.split(".");
    const altered = Buffer.from(data!, "base64");
    altered[0] = altered[0]! ^ 1;
    expect(() => decryptSecret([iv, tag, altered.toString("base64")].join("."), secret)).toThrow();
  });

  it("reconnaît la forme d'une clé API Anthropic", () => {
    expect(looksLikeApiKey(fake)).toBe(true);
    expect(looksLikeApiKey("sb_secret_abcdefghijklmnopqrstuvwxyz")).toBe(false);
    expect(looksLikeApiKey("sk-ant-court")).toBe(false);
  });
});
