# Reprendre le projet sur un autre ordinateur

À lire avec `CLAUDE.md` (périmètre, décisions, avancement) et `README.md` (installation).

## Où on en est (28 décembre 2026)
- Prototype, suivi regroupé par personne et fonctions IA terminés ; IA essayée avec une vraie clé.
- Installé sur le PC Windows : application lancée et connexion administrateur réussie. Lancement : voir README, section 7 (« Particularités rencontrées sous Windows »). Pas encore vérifié sur ce PC : les fonctions IA et `npm run test:isolation`.
- **Fait le 28 décembre :** migration 0018 et `seed_equipes.sql` exécutés et testés par Mélissa ; « Mon équipe » et l'accueil du personnel refaits (anneaux, recherche, vue par formation, cartes dépliables) . Ensuite le même jour : « Mes parcours » (filtres publiés / brouillons), import de document sur « Nouveau parcours », option dépôt de vidéos (0019), images (couverture et contenu « Image », 0020 et 0021, couverture testée), marque blanche poussée (étape 13, 0022, testée), évaluation à chaud avec résultats et export CSV sans nom (étape 14 partie 1, 0023 et 0024, testée). Tout est commité et poussé sur GitHub (dernier commit `69c722b`), sauf `docs/offres-a-decider.docx` (modifié, pas de nous : ne pas le commiter).
- **À REPRENDRE À LA PROCHAINE SESSION (rappel à faire à Mélissa dès l'ouverture) :**
  1. **Étape 14, suite :** registre numéroté des attestations (3 choix attendus : numéro continu par organisme et par année du type `ATT-2026-000123` ; une attestation régénérée garde son numéro, recommandé ; durée de conservation, à voir avec le RGPD), puis modèle d'attestation personnalisable (mentions à valider, voir la trame du 28 décembre : nature de l'action, résultat de l'évaluation des acquis, numéro, pied de page libre ; questions : temps de connexion à garder ou non, signature image ou électronique).
  2. **Palier 3 des médias : annotations sur images et VOIX OFF** enregistrée dans le navigateur (ne pas l'oublier). À cadrer d'abord : RGPD d'une voix (donnée personnelle, consentement, durée de conservation), format et taille des fichiers audio, où les stocker. Pas de montage vidéo intégré.
  3. **Palier 2 des médias :** vidéos hébergées (dépôt de fichier) seulement quand il y aura de vrais clients ; en attendant, liens YouTube / Vimeo et option service client (0019).
  4. **Test du contenu « Image »** dans un module (seule la couverture a été testée).
  5. Étape 15 (section « Qualiopi » du site : textes de Mélissa, capture ou courte vidéo, référencement), puis étape 16 (Vercel, e-mails).
  6. Questions ouvertes : décision sur les offres, forme juridique (BGE / CCI, contrat de travail), INPI et domaines pour Abiliteam, `npm run test:isolation` à relancer sur ce PC, import Word et PowerPoint pour l'IA, ancienne clé secrète Supabase à confirmer supprimée.
- **Migrations à exécuter dans Supabase :** 0019 (option vidéo), puis 0020 **seule**, puis 0021 (images), puis 0022 (marque blanche : adresse de connexion et message d'accueil), puis 0023 (évaluation à chaud), puis 0024 (export et récapitulatif des évaluations), puis 0025 (registre des attestations), puis 0026 (modèle d'attestation), puis 0027 (convocations), puis 0028 (conventions), puis 0029 (option clients externes), puis 0030 (protection de la signature). Tant qu'elles ne sont pas passées, les images et la couverture donnent une erreur claire et le reste fonctionne.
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
