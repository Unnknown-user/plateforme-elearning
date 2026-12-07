// Chiffrement des clés API des organismes avant stockage (AES-256-GCM).
// La clé de chiffrement vit dans les variables d'environnement, jamais dans la base : une copie
// de la base ne suffit pas à lire les clés des clients.
// ⚠️ À REVOIR AVANT MISE EN VENTE : coffre-fort de secrets dédié et rotation de la clé de chiffrement.
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

const derive = (secret: string) => createHash("sha256").update(secret).digest();

export function encryptSecret(plain: string, secret: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", derive(secret), iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map((part) => part.toString("base64")).join(".");
}

/** Lève une erreur si le texte chiffré a été modifié ou si la clé de chiffrement n'est pas la bonne. */
export function decryptSecret(encrypted: string, secret: string): string {
  const [iv, tag, data] = encrypted.split(".").map((part) => Buffer.from(part, "base64"));
  if (!iv || !tag || !data) throw new Error("Valeur chiffrée illisible.");
  const decipher = createDecipheriv("aes-256-gcm", derive(secret), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
}

export function looksLikeApiKey(value: string): boolean {
  return /^sk-ant-[A-Za-z0-9_-]{20,300}$/.test(value);
}
