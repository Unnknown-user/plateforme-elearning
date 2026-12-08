/**
 * Message affiché quand la connexion échoue. Volontairement vague sur le compte (on ne révèle pas si
 * l'e-mail existe), mais une panne de configuration ou de réseau ne doit pas passer pour un mauvais mot de passe.
 */
export function loginErrorMessage(error: { code?: string; status?: number }): string {
  // Un compte désactivé reçoit la même réponse : on ne révèle rien sur le compte.
  if (error.code === "invalid_credentials" || error.code === "user_banned") return "E-mail ou mot de passe incorrect.";
  if (error.status === 429) return "Trop d'essais. Patientez quelques minutes avant de recommencer.";
  const detail = error.code ?? (error.status ? `erreur ${error.status}` : "pas de réponse");
  return `Connexion au service impossible (${detail}). Vérifiez la configuration (.env.local) et votre accès à Internet.`;
}
