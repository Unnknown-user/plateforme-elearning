# Reprendre le projet sur un autre ordinateur

À lire avec `CLAUDE.md` (périmètre, décisions, avancement) et `README.md` (installation).

## Où on en est (28 décembre 2026)
- Prototype, suivi regroupé par personne et fonctions IA terminés ; IA essayée avec une vraie clé.
- Installé sur le PC Windows : application lancée et connexion administrateur réussie. Lancement : voir README, section 7 (« Particularités rencontrées sous Windows »). Pas encore vérifié sur ce PC : les fonctions IA et `npm run test:isolation`.
- **Fait le 28 décembre :** migration 0018 et `seed_equipes.sql` exécutés et testés par Mélissa ; « Mon équipe » et l'accueil du personnel refaits (anneaux, recherche, vue par formation, cartes dépliables) ; tout est commité, rien n'est poussé sur GitHub.
- **Migrations à exécuter dans Supabase :** 0019 (option vidéo), puis 0020 **seule**, puis 0021 (images), puis 0022 (marque blanche : adresse de connexion et message d'accueil), puis 0023 (évaluation à chaud), puis 0024 (export et récapitulatif des évaluations). Tant qu'elles ne sont pas passées, les images et la couverture donnent une erreur claire et le reste fonctionne.
- **À faire :** valider avec Mélissa le détail visible par les managers (RGPD) ; vérifier les écrans en production de démo avant une présentation.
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
- Les scripts SQL sont lancés à la main dans l'éditeur SQL de Supabase (migrations 0001 à 0017 appliquées ; 0018 à confirmer).

## Fichier à recréer
`.env.local` n'est pas sur GitHub. Le copier depuis le Mac par un moyen privé (clé USB ou gestionnaire de mots de passe).
Garder la même valeur `AI_KEY_ENCRYPTION_SECRET`, sinon la clé API enregistrée devient illisible.
