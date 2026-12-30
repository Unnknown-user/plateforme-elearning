# Reprendre le projet sur un autre ordinateur

À lire avec `CLAUDE.md` (périmètre, décisions, avancement) et `README.md` (installation).

## Où on en est (30 décembre 2026)
- Prototype, suivi, fonctions IA, marque blanche (étape 13) et preuves Qualiopi (étape 14) terminés et testés par Mélissa : évaluation à chaud, registre et modèle d'attestation, convocations, dossier de preuves, conventions facultatives.
- Page « Apprenants et suivi » en onglets ; section « Qualiopi » sur le site ; démo mise à jour (`docs/scenario-demo.md`, quatre scripts à lancer dans l'ordre : `reset_demo`, `seed_tracking`, `seed_equipes`, `seed_preuves`).
- Tests réels d'isolation : 77 réussis sur le PC Windows. Faille de la signature corrigée (0030).
- **Migrations 0001 à 0030 appliquées.** Tout est poussé sur GitHub jusqu'à `e8ddb0f`. `docs/offres-a-decider.docx` (modifié, pas de nous) : ne pas le commiter.

### À REPRENDRE (rappel à faire à Mélissa dès l'ouverture)
1. **Revoir le site avec elle : elle pense que certaines parties sont à retirer.** Parties actuelles, dans l'ordre : accueil ; « Tout ce qu'il faut pour former vos équipes » ; « Au bureau, à l'atelier, dans la poche » ; « Vous avez déjà vos procédures ? » ; accompagnement ; « Vos preuves de formation » ; « Vous vous êtes déjà dit ça ? » ; « Par où commencez-vous ? » ; assistant ; « Le jour du contrôle, vous êtes prêt » ; questions ; appel à la démonstration. Doublon repéré : « Le jour du contrôle » répète « Vos preuves de formation ».
2. **Mise en ligne (étape 16) :** d'abord vérifier les conditions et les prix actuels de Vercel et Supabase pour un usage commercial, puis proposer un plan. E-mails ensuite.
3. **Fin de l'étape 15 :** capture ou courte vidéo de démo, référencement (mieux une fois en ligne).
4. **Palier 3 des médias : annotations sur images et VOIX OFF** (ne pas l'oublier), à cadrer d'abord (RGPD d'une voix). Palier 2 (vidéos hébergées) quand il y aura de vrais clients.
5. **Décisions de Mélissa attendues :** adresse e-mail de contact (le site affiche encore `contact@exemple.fr`), offres et prix, forme juridique, INPI et domaines.

### Aussi en attente
- Test du contenu « Image » dans un module ; vérifier que la signature apparaît sur l'attestation téléchargée par un apprenant.
- Avant la vente : RGPD (conservation des preuves), mentions d'attestation, de convocation et trame de convention à faire valider, audit de sécurité.
- Comptes d'essai à désactiver avant une démonstration.

- **Feuille de route approuvée :** 0 clore les dates limites · 1 jeu de démo (fait, à tester) et mise à jour de `docs/scenario-demo.md` (fait) · 2 site (message recentré fait ; reste « Qualiopi » avec les textes de Mélissa, capture ou vidéo, référencement) · 3 marque blanche poussée (étape 13) · 4 Qualiopi dans le produit (étape 14) · puis Vercel et e-mails, RGPD et sécurité, compteur d'utilisateurs actifs, page « Offre et tarifs ».
- **Décisions de Mélissa le 19 décembre :** nom Abiliteam ; positionnement « La plateforme de formation de votre entreprise » ; IA comprise dans l'abonnement avec quota (à confirmer, voir `CLAUDE.md`) ; deux formations vitrine sur l'IA à rédiger. Question ouverte : forme juridique de l'entreprise (à voir avec un conseiller BGE ou CCI ; vérifier aussi son contrat de travail avant de créer la société).
- **Idées de suite pour l'IA :** import Word et PowerPoint, régénération d'un module, source affichée par module.
- **En attente de Mélissa :** décision sur les offres (`docs/offres-a-decider.docx`). Ne rien mettre sur le site avant sa réponse. Le contenu du dossier est résumé dans `CLAUDE.md` (« Offre commerciale ») ; il en découle un développement à valider : le compteur d'utilisateurs actifs par mois.
- À faire plus tard : analyser ensemble le parcours « test PDF vers formation » (vérifier la question 3 du quiz : le PDF donne un délai d'échange, pas de remboursement).
- Aussi en attente : 10 à 15 vraies questions RH de test, adresse e-mail de contact du site, validation des mentions de l'attestation, des colonnes d'export et des règles de complétion et de notation.
- À vérifier : l'ancienne clé secrète Supabase (affichée par erreur) est bien supprimée dans Supabase.

## Façon de travailler
- Français simple ; petites étapes testées, un commit en français par étape.
- Ne pousser sur GitHub que sur demande.
- Uniquement des données fictives ; RGPD à traiter avant tout vrai salarié.
- Aucune clé ni mot de passe dans le code, dans Git ou dans le chat. Le mot de passe de démonstration est dans le README.
- Les scripts SQL sont lancés à la main dans l'éditeur SQL de Supabase (migrations 0001 à 0030 appliquées).

## Fichier à recréer
`.env.local` n'est pas sur GitHub. Le copier depuis le Mac par un moyen privé (clé USB ou gestionnaire de mots de passe).
Garder la même valeur `AI_KEY_ENCRYPTION_SECRET`, sinon la clé API enregistrée devient illisible.
