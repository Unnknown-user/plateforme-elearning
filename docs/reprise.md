# Reprendre le projet sur un autre ordinateur

À lire avec `CLAUDE.md` (périmètre, décisions, avancement) et `README.md` (installation).

## Où on en est (7 décembre 2026)
- Prototype, suivi regroupé par personne et fonctions IA terminés ; IA essayée avec une vraie clé.
- Installé sur le PC Windows : application lancée et connexion administrateur réussie. Lancement : voir README, section 7 (« Particularités rencontrées sous Windows »). Pas encore vérifié sur ce PC : les fonctions IA et `npm run test:isolation`.
- **En attente de Mélissa :** décision sur les offres (`docs/offres-a-decider.docx`). Ne rien mettre sur le site avant sa réponse. Le contenu du dossier est résumé dans `CLAUDE.md` (« Offre commerciale ») ; il en découle un développement à valider : le compteur d'utilisateurs actifs par mois.
- À faire plus tard : analyser ensemble le parcours « test PDF vers formation » (vérifier la question 3 du quiz : le PDF donne un délai d'échange, pas de remboursement).
- Aussi en attente : 10 à 15 vraies questions RH de test, adresse e-mail de contact du site, validation des mentions de l'attestation, des colonnes d'export et des règles de complétion et de notation.
- À vérifier : l'ancienne clé secrète Supabase (affichée par erreur) est bien supprimée dans Supabase.

## Façon de travailler
- Français simple ; petites étapes testées, un commit en français par étape.
- Ne pousser sur GitHub que sur demande.
- Uniquement des données fictives ; RGPD à traiter avant tout vrai salarié.
- Aucune clé ni mot de passe dans le code, dans Git ou dans le chat. Le mot de passe de démonstration est dans le README.
- Les scripts SQL sont lancés à la main dans l'éditeur SQL de Supabase (migrations 0001 à 0017 déjà appliquées : la base est en ligne, rien à relancer).

## Fichier à recréer
`.env.local` n'est pas sur GitHub. Le copier depuis le Mac par un moyen privé (clé USB ou gestionnaire de mots de passe).
Garder la même valeur `AI_KEY_ENCRYPTION_SECRET`, sinon la clé API enregistrée devient illisible.
