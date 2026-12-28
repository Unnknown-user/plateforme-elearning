# CLAUDE.md — Plateforme e-learning en marque blanche

> Source de vérité du projet. À relire avant chaque action et à mettre à jour à chaque étape.
> Porteuse du projet : Mélissa (non développeuse, expertise formation / Qualiopi / OPCO). Interface et communication en **français** ; code en **anglais**.

## Objectif
Prototype démontrable à 10-15 prospects (petits organismes de formation, PME sans LMS) pour valider la demande avant tout investissement. Ce n'est **pas** un prototype jetable : chaque choix doit permettre d'évoluer vers un produit vendable sans réécriture. Démo visée : environ 1 mois après le 2026-10-09.

## Périmètre strict : 5 fonctionnalités
1. **Comptes et rôles** : administrateur de l'organisme, formateur, apprenant. Authentification via service éprouvé (Supabase Auth), jamais codée maison.
2. **Création de parcours** : modules composés de contenus simples (texte, vidéo via lien, PDF).
3. **Quiz** : choix unique, choix multiple, vrai/faux ; score, seuil de réussite paramétrable, nombre de tentatives paramétrable, correction affichable ou non.
4. **Suivi de progression et traces Qualiopi** : temps passé, résultats aux quiz, statut d'avancement ; export CSV et attestation de fin de parcours en PDF.
5. **Marque blanche** : nom, logo, couleurs de l'organisme appliqués à l'interface.

Ajout validé : une **page d'accueil publique légère** (option A, dernière étape avant la démo). Pas de vitrine multi-pages.

## Stack retenue (et pourquoi)
- **Next.js (App Router) + TypeScript + Tailwind** : très répandu, un freelance moyen peut le reprendre.
- **Supabase** (région UE) : authentification, base PostgreSQL, stockage de fichiers. Isolation entre organismes assurée dans la base (Row Level Security).
- **Vercel** (région Paris) pour l'hébergement. **Vitest** (+ Testing Library) pour les tests ; Playwright envisagé pour les tests de bout en bout.
- Alternative écartée : Next.js + Clerk + Neon (isolation uniquement dans le code, plus cher, 3 services, données non hébergées en UE par défaut).

## Règles non négociables
- Données **fictives uniquement**. Jamais de clé ni de secret dans le code : `.env.local` (exclu de Git) + `.env.example` documenté.
- **Isolation stricte** : chaque donnée métier porte `organization_id` ; règles RLS + tests automatisés.
- Une étape = vérification (démarrage + tests) → commit Git en français → explication à Mélissa → pause jusqu'à son feu vert.
- Toute information métier (Qualiopi, attestation, vocabulaire) : on demande à Mélissa.
- Pilote avec de vrais apprenants (autres que Mélissa) : alerter, RGPD à traiter avant. Principe « privacy by design » appliqué dès maintenant.
- Hors périmètre : ajouter à « Plus tard », signaler à Mélissa, proposer un échange avec l'une des 5 fonctionnalités.

## Conventions
- Code, noms de fichiers, variables, tables : anglais. Textes visibles, messages de commit, documentation : français.
- Fichiers en `kebab-case`, composants React en `PascalCase`, tables SQL en `snake_case` pluriel.
- Code commenté de façon utile (le « pourquoi »), lisible par un développeur qui reprend le projet.
- Tests à côté du code (`*.test.ts(x)`), obligatoires sur : droits d'accès, calcul des scores, traces de progression.
- Commandes : `npm run dev` · `npm test` · `npm run typecheck` · `npm run lint` · `npm run build`.
- Note : le Git installé sur le Mac (2.23) est ancien ; pas d'option `git init -b`.
- Sous Windows : `npm.cmd`, et `--use-system-ca` si la connexion à Supabase échoue (README, section 7).

## État d'avancement
- [x] **Étape 1** — Initialisation (projet, Git, tests, CLAUDE.md, README.md) — 2026-10-09
- [x] **Étape 2** — Comptes et rôles + isolation + tests : droits par rôle (`permissions.ts`), schéma + RLS (`supabase/migrations`), comptes de démo (`supabase/seed.sql`), test d'isolation sur base réelle (`npm run test:isolation`), page de connexion, protection des pages (`src/proxy.ts`), menu par rôle — 2026-10-09
- [x] **Étape 3** — Personnalisation marque blanche (nom, couleur, logo avec retrait, refonte de l'interface : menu latéral, cartes) — 2026-10-09
- [x] **Étape 4** — Création de parcours : parcours, modules, contenus texte / vidéo (YouTube, Vimeo) / PDF, publication, aperçu apprenant, parcours fictifs lorem (`supabase/seed_courses.sql`) — 2026-10-09
- [x] **Étape 5** — Quiz : choix unique / multiple / vrai-faux, seuil et tentatives paramétrables, correction affichable ou non, score calculé dans la base, bonnes réponses invisibles aux apprenants, 3 quiz fictifs (`supabase/seed_quizzes.sql`). Ajouts : modification du titre/durée/objectifs d'un parcours, réordonnancement des modules et contenus — 2026-10-09
- [x] **Étape 6** — Suivi et traces Qualiopi : contenus terminés, temps passé (plafonné côté base), avancement et statut par parcours, tableau de suivi, export CSV (suivi + résultats aux quiz), attestation de fin de parcours en PDF, mentions légales de l'organisme, apprenants et activité fictifs (`supabase/seed_tracking.sql`) — 2026-10-09
- [x] **Étape 7** — Page d'accueil publique légère, scénario de démo prospect (`docs/scenario-demo.md`), remise à zéro de la démo (`supabase/reset_demo.sql`), jeu de données de démonstration complet — 2026-10-09

**Le prototype des 5 fonctionnalités est complet.** Avant les démos, Mélissa a validé (2026-10-20) une phase d'extensions, **puis** le déploiement sur Vercel. Ensuite : démos auprès de 10-15 prospects, puis la feuille de route ci-dessous avec un développeur professionnel.

### Phase d'extensions (validée le 2026-10-20, une étape = vérification → commit → explication → pause)
- [x] **Étape 8a** — Fiabilisation : erreurs d'actions visibles, confirmation avant suppression, page d'erreur — 2026-10-20
- [x] **Étape 8** — Quiz : modifier et réordonner les questions après création (fonction SQL `update_question`, migration 0006, tests sur base réelle) — 2026-10-20
- [x] **Étape 9** — Dupliquer un parcours (modules, contenus, quiz, PDF ; copie en brouillon ; fonction SQL `duplicate_course`, migration 0007, tests sur base réelle) — 2026-10-20
- [x] **Étape 10** — Inscription des apprenants aux parcours, individuelle (10a : table `enrollments`, règle d'accès unique `can_access_course`, migrations 0008 + correctif 0009) et par groupe (10b : groupes d'apprenants, page « Groupes », migration 0010) ; l'apprenant ne voit que les parcours publiés auxquels il est inscrit. Recherche par nom et cases à cocher pour inscrire. Tests sur base réelle 60/60 — 2026-10-20
- [x] **Étape 11** — Invitation des utilisateurs par lien (page « Utilisateurs », page `/invitation`, prénom et nom séparés, migration 0011). Parcours d'invitation vérifié de bout en bout, tests sur base réelle 62/62 — 2026-12-07
- [x] **Étape 12 / lot 1** — Accueil par rôle : tableau de bord (complétion, « à relancer » = non commencé ou inactif depuis 14 jours, parcours les plus suivis, guide de démarrage), « Reprendre ma formation » pour l'apprenant, menu mobile, style modernisé — 2026-12-07
- [x] **Lot 2** — Site vitrine refait : animations, cas d'usage par onglets, essai interactif de la marque blanche (retiré ensuite à la demande de Mélissa : peu utile à un dirigeant de PME), questions fréquentes (cible PME / ETI) — 2026-12-07
- [x] **IA 1** — Document (PDF ou texte) → parcours en brouillon avec objectifs et quiz, clé API Anthropic propre à chaque organisme (migration 0012). Code écrit le 2026-12-07 ; essayé avec une vraie clé le 2026-12-07 (réponse en 6 s, source citée) ; tests sur base réelle 66/66
- [x] **IA 2** — Assistant interne pour tous les salariés (documents de référence + formations accessibles à la personne, sources citées), même clé API, migration 0013. Code écrit le 2026-12-07 ; essayé avec une vraie clé le 2026-12-07 (réponse en 6 s, source citée) ; tests sur base réelle 66/66
- [x] **Lot 3** — Parcours à l'invitation, bouton « + », retrait (désactivation) des comptes, notifications apprenant, règles de quiz (migration 0014) — 2026-12-08
- [x] **Lot 4** — Équipes : fonction, service et manager de rattachement (invitation, puis modification d'une personne existante dans une fenêtre « Modifier »), liste « Utilisateurs » en colonnes alignées, page « Mon équipe » (avancement), notification de rattachement au manager, relances par personne ou par parcours (migrations 0015 à 0017). Tests 128/128 — 2026-12-10
- [x] **Dates limites, nom Abiliteam, site recentré** — délai par parcours avec rappels (migration 0018, à exécuter et tester), jeu de démo des équipes (`supabase/seed_equipes.sql`), page d'accueil refaite autour de « La plateforme de formation de votre entreprise » — 2026-12-19. Suite (2026-12-28) : « Mon équipe » avec recherche par nom, personnes repliables, vue « par formation » et anneaux (avancement, échéances, par formation) ; accueil du personnel avec les mêmes anneaux et cartes de chiffres dépliables (composants `donut-chart.tsx`, `progress-donuts.tsx`). Tests 141/141.
- [x] **Étape 13** — Marque blanche poussée : adresse de connexion par organisme `/login/<identifiant>` (nom, logo, couleur, message), message d'accueil sur les accueils, réglages dans « Paramètres » (migration 0022 à appliquer ; code écrit le 2026-12-28, à tester). L'attestation reprenait déjà logo, nom et couleur de l'organisme
- [ ] **Étape 14** — Qualiopi : (1) évaluation à chaud en fin de parcours : code écrit le 2026-12-28, migration 0023 à appliquer, à tester ; (2) registre numéroté des attestations et (3) modèle d'attestation personnalisable : à faire (trame proposée à Mélissa le 2026-12-28)
- [ ] **Étape 15** — Site public : section « Qualiopi » (textes de Mélissa), capture / courte vidéo de démo, référencement de base
- [ ] **Étape 16** — Déploiement sur Vercel (région Paris) + démo hébergée
- Hors périmètre **validées mais à planifier après les premières démos** : notifications par e-mail, banque de questions et tirage aléatoire, messagerie formateur-apprenant, page « Offre et tarifs », formulaire de demande de démo (RGPD d'abord), mentions légales et politique de confidentialité.

## Journal des décisions
| Date | Décision | Raison |
|---|---|---|
| 2026-10-09 | Stack Next.js + Supabase + Vercel | Un seul service pour auth/BDD/fichiers, hébergement UE, isolation via RLS |
| 2026-10-09 | Un seul site ; l'organisme est déterminé à la connexion | Simplicité du prototype ; sous-domaines par organisme plus tard |
| 2026-10-09 | Budget 0 € : offres gratuites, pas de nom de domaine pour l'instant | Choix de Mélissa |
| 2026-10-09 | Page d'accueil publique légère (option A) en étape 7 | Montrer l'expertise de Mélissa sans mettre le délai en danger |
| 2026-10-09 | Projet dans `plateforme-elearning/` avec son propre dépôt Git | Le dossier personnel est lui-même un dépôt Git ; éviter tout mélange |
| 2026-10-09 | Test d'isolation contre la vraie base Supabase (hors `npm test`) | Seul moyen de prouver que les règles RLS fonctionnent ; données fictives |
| 2026-10-09 | Noms accentués du seed écrits en séquences U&'\00e9' | Un copier-coller via le presse-papiers avait corrompu les accents |
| 2026-10-09 | Options `cacheComponents` / `partialPrefetching` de Next.js retirées | Activées par défaut dans le modèle de projet, elles imposent des contraintes inutiles : tout l'espace connecté est propre à chaque personne (rendu à la demande) |
| 2026-10-09 | Next.js 16 : `src/proxy.ts` remplace `middleware.ts` | Convention officielle de cette version |
| 2026-10-09 | Refonte de l'interface dans l'esprit des LMS modernes (menu latéral, cartes, accent = couleur de l'organisme via variables CSS `--brand`) ; icônes lucide-react | Demande de Mélissa ; inspiration d'ergonomie uniquement, sans reprise de marque ni d'éléments protégés |
| 2026-10-09 | Logo : PNG/JPEG/WebP, 1 Mo max, SVG refusé ; dossier = identifiant de l'organisme ; lecture publique | Un SVG peut contenir du code actif ; la base empêche d'écrire dans le dossier d'un autre organisme |
| 2026-10-09 | Parcours > modules > contenus ; l'apprenant ne voit que les parcours publiés (règle dans la base) ; clés composites (id, organization_id) pour interdire tout rattachement entre organismes | Isolation et brouillons garantis par la base, pas seulement par le code |
| 2026-10-09 | Vidéos : YouTube et Vimeo seulement, intégrées via youtube-nocookie ; PDF 10 Mo en bucket privé, liens temporaires 1 h | Limite le risque (pas de lien arbitraire intégré) et respecte la vie privée |
| 2026-10-09 | Copie du SQL dans le presse-papiers avec `LC_ALL=en_US.UTF-8 pbcopy` | Sinon les accents sont corrompus (problème rencontré à l'étape 2) |
| 2026-10-09 | Écran de gestion d'un parcours : chaque contenu est affiché comme chez l'apprenant (même composant), avec « Modifier » et « Supprimer » dessous ; modules renommables | Demande de Mélissa : voir ce que voit l'apprenant en éditant |
| 2026-10-09 | Quiz : bonnes réponses dans une table séparée (`choice_keys`) lisible par le seul personnel ; score calculé par la fonction SQL `submit_quiz_attempt` ; aucune écriture directe des tentatives | Un apprenant ne peut ni lire les réponses ni s'inventer une note |
| 2026-10-09 | Notation : 1 point par question, tout-ou-rien (choix multiple : il faut cocher exactement les bonnes réponses) ; réussite si score >= seuil | Règle simple et lisible, À VALIDER avec Mélissa |
| 2026-10-09 | Tests des quiz : parcours temporaire créé puis supprimé (cascade) | Ne consomme pas les tentatives des comptes de démo |
| 2026-10-09 | Avancement = (contenus terminés + quiz réussis) / (contenus + quiz) ; « terminé » à 100 % ; contenu terminé = déclaré par l'apprenant (bouton) | Règle simple et lisible, À VALIDER avec Mélissa |
| 2026-10-09 | Temps passé mesuré par signaux de présence (30 s) ; la base plafonne chaque signal au temps réellement écoulé | Empêche de gonfler le temps ; reste une approximation (présence à l'écran) |
| 2026-10-09 | Écriture des traces uniquement via les fonctions SQL `mark_content_done` et `track_course_time` | L'apprenant ne peut pas falsifier ses traces |
| 2026-10-09 | Exports CSV : séparateur « ; », UTF-8 avec BOM, cellules neutralisées contre l'injection de formules | Ouverture directe dans Excel français, sans faille d'injection |
| 2026-10-09 | Attestation PDF générée avec pdf-lib, mentions : organisme + n° de déclaration d'activité, apprenant, parcours, durée prévue / connexion, période, objectifs, évaluations, signataire | Base validée par Mélissa, à peaufiner |
| 2026-10-09 | Tests réels : jetons de connexion mis en cache (`tests/auth-helper.ts`) | Supabase limite les connexions rapprochées (erreur 429) |
| 2026-10-09 | Page d'accueil publique légère : textes sans chiffre ni témoignage inventé ; contact par lien mailto (adresse dans `NEXT_PUBLIC_CONTACT_EMAIL`), aucun formulaire ni donnée collectée | Éviter toute allégation non vérifiable et tout traitement de données personnelles avant le RGPD |
| 2026-10-09 | Script `supabase/reset_demo.sql` limité aux deux organismes fictifs | Rejouer la démo à l'identique (tentatives de quiz limitées, couleurs modifiées en direct) |
| 2026-10-20 | Actions serveur à bouton simple : `assertChanged` lève une erreur si la base échoue ou ignore l'écriture (RLS) ; page `error.tsx` en français ; confirmation avant toute suppression (`ConfirmButton`) | Une suppression refusée paraissait réussie ; un clic accidentel effaçait un parcours entier |
| 2026-10-20 | Extension du périmètre validée par Mélissa : étapes 8 à 15 (voir « Phase d'extensions »), déploiement Vercel repoussé après elles (étape 16) | Démo plus crédible (inscriptions, invitations, tableau de bord, Qualiopi) ; le périmètre reste les 5 fonctionnalités, étendues |
| 2026-10-20 | Accès d'un apprenant = parcours publié ET (inscription individuelle OU membre d'un groupe inscrit), écrit en un seul endroit SQL (`is_enrolled`, `can_access_course`) ; le personnel voit tout | Une règle unique évite qu'une table oublie la vérification ; les groupes l'ont étendue sans toucher aux autres règles |
| 2026-10-20 | Désinscription, retrait d'un groupe ou suppression d'un groupe : l'accès est retiré, les traces (contenus terminés, temps, tentatives) sont conservées | Historique consultable par le personnel (Qualiopi) ; effacement à traiter avec le RGPD |
| 2026-10-20 | Reprise de l'existant à la migration 0008 : tous les apprenants inscrits aux parcours déjà publiés ; `reset_demo.sql` fait de même | La démo continue de fonctionner à l'identique |
| 2026-10-20 | Groupes et inscriptions : réservés au personnel (RLS) ; un apprenant ne les voit pas ; un compte non apprenant ne peut être ni inscrit ni membre ; nom de groupe unique par organisme (casse ignorée) | Confidentialité entre apprenants, cohérence des données |
| 2026-10-20 | Duplication d'un parcours par fonction SQL `duplicate_course` (droits de l'appelant) + copie des PDF côté application ; copie en brouillon, sans inscriptions ni traces ; chaque copie a ses propres fichiers PDF | Atomicité en base ; supprimer un PDF d'une copie n'efface jamais celui de l'original |
| 2026-10-20 | Modification d'une question de quiz par fonction SQL `update_question` ; choix recréés, tentatives déjà enregistrées non recalculées | Pas de question à moitié modifiée ; l'historique des notes reste fidèle à ce que l'apprenant a vu |
| 2026-10-20 | Noms d'apprenants affichés « NOM Prénom » (suivi, exports CSV, attestation, listes d'inscription) et triés par nom de famille ; le nom de famille est le dernier mot du nom complet | Demande de Mélissa ; hypothèse à lever en séparant prénom et nom à l'étape 11 (limite : « Le Gall ») |
| 2026-10-20 | Tests sur base réelle : délai relevé à 30 s | Les tests passent par Internet ; 5 s provoquait des échecs aléatoires |
| 2026-12-07 | Invitation par lien copié par l'administrateur (pas d'e-mail) ; jeton placé après « # » et consommé seulement à la validation ; rôles invitables : formateur et apprenant ; pas de nouveau lien pour un administrateur | Choix de Mélissa (option A) : gratuit, aucun mot de passe manipulé par l'administrateur |
| 2026-12-07 | Clé « secret » Supabase utilisée uniquement côté serveur (`src/lib/supabase/admin.ts`), après contrôle du rôle ; organisme toujours pris dans la session | Seul moyen de créer des comptes ; elle ignore les règles d'isolation |
| 2026-12-07 | Next.js 16.4.0 → 16.4.6 | La version précédente a une faille publiée et bloquait la compilation |
| 2026-12-07 | Cible confirmée : PME / ETI ; ergonomie à faire évoluer en s'inspirant de 360Learning (principes, sans copier la marque) | Demande de Mélissa |
| 2026-12-07 | Site vitrine animé (CSS et petits composants, aucune bibliothèque ajoutée), animations désactivées si le visiteur le demande ; aucun logo client, témoignage ni chiffre inventé | Demande d'un site dynamique et design, sans allégation fausse |
| 2026-12-07 | « En retard » remplacé par « à relancer » : il n'existe pas encore de dates limites | Ne pas annoncer une information que la plateforme n'a pas |
| 2026-12-07 | L'IA entre dans le périmètre (positionnement « IA first », cible PME sans service formation) | Décision de Mélissa |
| 2026-12-07 | Chaque organisme apporte sa clé API Anthropic ; chiffrée (AES-256-GCM), table sans aucune règle d'accès, jamais réaffichée | L'organisme est facturé directement ; un abonnement Claude.ai ne peut pas être branché |
| 2026-12-07 | Génération avec Claude Opus 5.5, sortie JSON contrôlée avant enregistrement, toujours en brouillon ; repli automatique d'Anthropic activé en cas de refus | Aucune publication sans relecture humaine |
| 2026-12-07 | L'offre inclut l'accompagnement du client à la création de son compte API (`docs/accompagnement-api.md`) ; le client saisit lui-même sa clé | Décision de Mélissa ; la clé ne transite par personne d'autre |
| 2026-12-07 | Assistant ouvert à tous les salariés ; questions et réponses non enregistrées ; réponses limitées aux documents fournis, avec sources ; 20 questions par heure et par personne | Choix de Mélissa ; limiter les données personnelles et la facture du client |
| 2026-12-07 | Assistant : documents découpés en passages, recherche plein texte en français dans la base (mots et synonymes proposés par l'IA), seuls les passages trouvés sont envoyés ; PDF lus avec `unpdf`, fichiers non conservés | Tout relire à chaque question coûtait trop cher au client |
| 2026-12-07 | Site réécrit autour du message « Le service formation que votre entreprise n'a pas encore » (formulation de Mélissa) ; visuels = scènes animées du produit (exemples signalés fictifs), pas de photos de banque d'images ; les fonctions d'IA annoncées sont à essayer avant de montrer le site | Demande d'un site plus percutant |
| 2026-12-07 | Charte commune site / plateforme : menu sombre teinté à la couleur de l'organisme, pastille blanche active, indicateurs en dégradé, connexion et invitation sombres ; maquettes ordinateur / tablette / téléphone dessinées en code sur le site | Demande de Mélissa ; la marque blanche reste portée par la couleur de chaque organisme |
| 2026-12-07 | Site : fonds limités à une famille (bleu nuit, indigo très clair, blanc) ; maquettes détaillées fidèles à la plateforme (créer une formation, suivre l'équipe, se former), dessinées à taille réelle puis réduites | Demande de Mélissa : couleurs plus harmonieuses, visuels plus précis |
| 2026-12-07 | Recherche gratuite sans IA dans les documents et formations (page Assistant) ; l'IA devient une option activée par la clé de l'organisme | Une PME peut démarrer sans frais ni compte API ; démos plus simples |
| 2026-12-07 | Suivi : une ligne par personne, parcours dépliables, recherche par nom ou prénom (sans accents) | Demande de Mélissa : illisible avec une ligne par formation dès 100 salariés |
| 2026-12-08 | Parcours publiés attribuables dès la création du lien d'invitation (apprenants seulement, avec les droits de l'administrateur) ; le suivi liste aussi les apprenants sans parcours | Demande de Mélissa : une personne invitée sans parcours était introuvable dans le suivi |
| 2026-12-08 | Retrait d'un utilisateur = désactivation (blocage Supabase), réactivable ; jamais pour un administrateur ni soi-même. Bouton « + » du suivi pour ajouter des parcours à un apprenant | Choix de Mélissa : conserver les preuves de formation |
| 2026-12-08 | Notifications sur la plateforme (nouveau parcours, attestation disponible) en haut de « Mes formations », déduites du suivi, sans table ni lecture/non-lu. Notifications par e-mail (nouveau parcours, documents de fin de formation) à réaliser **après la mise en ligne** (étape 16) | Demande de Mélissa ; l'e-mail demande un service d'envoi, une adresse expéditrice et un site en ligne |
| 2026-12-08 | Quiz réussi à 100 % : plus de nouvelle tentative proposée (règle d'écran, la base ne la refuse pas) ; en dessous de 100 %, les tentatives restantes restent disponibles | Demande de Mélissa |
| 2026-12-08 | Comptes désactivés masqués dans le suivi (case pour les afficher) et exclus de l'accueil | Demande de Mélissa : une personne retirée ne doit plus encombrer la liste |
| 2026-12-08 | Quiz accessibles seulement quand tous les contenus du parcours sont terminés ; tentatives épuisées sans réussite = parcours à reprendre (contenus décochés et archivés, tentatives conservées, quiz réussis acquis). Migration 0014 | Demande de Mélissa |
| 2026-12-10 | Invitation : fonction, service (texte libre avec suggestions des services existants) et manager de rattachement (membre du même organisme, imposé par clé étrangère composite) facultatifs ; parcours choisis dans une liste déroulante à cases à cocher. Migration 0015 | Demande de Mélissa |
| 2026-12-10 | « Mon équipe » : tout manager (admin, formateur ou apprenant) voit l'avancement (statut, %, dernière activité) des personnes rattachées, sans temps passé ni notes de quiz. Lecture avec la clé « secret », limitée côté serveur à `manager_id` = la personne connectée et à son organisme (les règles de la base ne sont pas élargies). Notification sur la plateforme pendant 14 jours après le rattachement (date posée par la base, migration 0016) ; e-mail après la mise en ligne | Demande de Mélissa ; à valider : contenu visible par le manager (RGPD) |
| 2026-12-10 | Relance par le manager (par personne ou par parcours) : notification sur la plateforme chez l'apprenant (table `reminders`, migration 0017, écriture par le serveur seulement), au plus une relance par parcours et par 24 h, visible 14 jours tant que le parcours n'est pas terminé. E-mail après la mise en ligne | Demande de Mélissa |
| 2026-12-10 | Fonction, service et manager modifiables après la création (fenêtre « Modifier », droits de l'administrateur, sans clé « secret ») ; liste « Utilisateurs » en colonnes à emplacements fixes (grand écran seulement : la page fait environ 59 rem de large), personne désactivée grisée et barrée avec le badge « Accès retiré » ; boutons de relance grisés (parcours terminé ou déjà relancé) | Demandes de Mélissa |
| 2026-12-13 | Dates limites : délai en jours facultatif sur chaque parcours, compté depuis l'inscription (ou depuis le jour où le délai est fixé, pour les personnes déjà inscrites) ; rappel sur la plateforme 7 jours avant puis « En retard » (apprenant, manager, suivi, accueil, export CSV). Calculé à l'affichage, sans tâche planifiée. Migration 0018. Non copié à la duplication d'un parcours. E-mail après la mise en ligne | Choix de Mélissa ; extension du périmètre |
| 2026-12-19 | Nom du produit : Abiliteam (affiché sur le site et la page de connexion ; la plateforme d'un organisme garde son propre nom de marque blanche). Noms techniques (dépôt, dossier, paquet) inchangés | Choix de Mélissa ; vérification INPI et domaines encore à faire |
| 2026-12-19 | Positionnement du site : « La plateforme de formation de votre entreprise » (outil pour construire, diffuser et suivre les formations, avec un accompagnement en ingénierie pédagogique en complément). L'IA n'est plus un titre : aide facultative à la conception à partir d'un document, assistant interne en option. Remplace « Le service formation que votre entreprise n'a pas encore » | Décision de Mélissa (le site faisait fausse route en parlant de « plateforme e-learning IA ») |
| 2026-12-19 | Deux formations vitrine envisagées pour les démos : « Bonnes pratiques de l'IA en entreprise » et « Prise en main de l'IA, niveau débutant ». À rédiger avec Mélissa ; ne pas les annoncer sur le site avant qu'elles existent | Idée de Mélissa |
| 2026-12-19 | Qui paie l'IA : option retenue, à confirmer après les premiers retours de prospects, = **IA comprise dans l'abonnement avec un quota mensuel de parcours générés**, et possibilité de brancher sa propre clé API (au-delà du quota, ou pour un client qui veut garder la maîtrise). Modifie en partie la décision du 2026-12-07 (« chaque organisme apporte sa clé »), qui reste le fonctionnement actuel du code | Décision de Mélissa. Coût mesuré : environ 0,08 $ par parcours lors des essais (à confirmer sur des documents réels) |
| 2026-12-28 | Dépôt de fichiers vidéo = **option activée par le service client** à la mise en place de la plateforme (`organizations.video_upload_enabled`, migration 0019, modifiable seulement depuis l'éditeur SQL ou côté serveur, jamais par l'administrateur du client). Sans l'option, choisir « Vidéo (fichier) » ouvre une fenêtre qui renvoie au service client ; le dépôt lui-même n'est pas encore construit (hébergement vidéo à choisir : limite de taille de Supabase). Liens YouTube / Vimeo inchangés | Demande de Mélissa |
| 2026-12-28 | Plan « médias » validé par Mélissa en 3 paliers : (1) images : couverture de parcours et contenu « Image » (PNG, JPEG, WebP, 5 Mo, description facultative ; migrations 0020 puis 0021, à lancer séparément et dans cet ordre ; bucket privé `course-files`, liens temporaires, copiées à la duplication) — code écrit, à tester ; (2) vidéo : liens YouTube / Vimeo, dépôt de fichier = option service client (0019) ; (3) annotations sur images et voix off enregistrée dans le navigateur : à faire plus tard (RGPD : une voix est une donnée personnelle). Pas de montage vidéo intégré (outils externes) | Décision de Mélissa |
| 2026-12-28 | Connexion à l'image de l'organisme : adresse `/login/<identifiant>` (identifiant choisi par l'administrateur, unique, minuscules / chiffres / tirets). Avant connexion, seuls nom, logo, couleur et message d'accueil sont lisibles (fonction SQL `login_branding`, migration 0022) ; adresse inconnue = page introuvable. Le message d'accueil, public, ne doit rien contenir de confidentiel. La page `/login` d'Abiliteam reste inchangée ; sous-domaine par organisme toujours « plus tard » | Étape 13 |
| 2026-12-28 | Évaluation à chaud (indicateur 30) : 7 questions fixes notées de 1 à 5 + recommandation + 3 champs libres ; **facultative** (l'attestation reste téléchargeable sans), proposée quand le parcours est terminé, une par personne et par parcours. Réponses nominatives dans la base (trace d'audit) ; le personnel ne lit jamais la table : résultats agrégés et commentaires **sans nom** (fonctions SQL, migration 0023). Seule la case « difficulté ou réclamation » est lue avec le nom, avec un statut « traitée ». Évaluation à froid après la mise en ligne (e-mails) ; circuit complet de réclamation (indicateur 31) plus tard. Avec peu de réponses, un commentaire reste reconnaissable : signalé dans l'écran | Choix de Mélissa |
| 2026-10-09 | `@types/node` en v24 | Aligné sur Node 24 ; évite un conflit de dépendances avec Vitest |

## Offre commerciale (propositions du 2026-12-08, à valider par Mélissa)
Source : `docs/offres-a-decider.docx` (récapitulatif d'une session parallèle). **Rien n'est publié sur le site** et rien n'est décidé tant que Mélissa n'a pas répondu à la partie « Tes décisions » du dossier. Ne pas écrire de prix ni de promesse sur le site avant sa réponse.
- **Positionnement :** adopté le 2026-12-19 pour le site : « La plateforme de formation de votre entreprise » (voir le journal des décisions) ; la formule du dossier « Une plateforme IA et une ingénierie pédagogique à vos côtés » n'est pas retenue. Le revenu viendrait surtout de l'accompagnement ; concurrents à surveiller : Maestro LMS, TalentLMS.
- **Cible proposée :** 30 à 150 utilisateurs actifs (PME de 50 à 250 salariés environ), grille affichable jusqu'à 150 actifs puis « sur devis ».
- **Trois offres proposées :** Autonome (plateforme et assistant), Guidée (+ 270 € par mois : une demi-journée d'ingénierie pédagogique), Accompagnée (+ 480 € par mois : une journée). Plateforme : 119 € par mois jusqu'à 30 actifs, puis 3 € (31e à 100e), 2 € (101e à 150e), 1 € (à partir du 151e). Engagement de 12 mois payé chaque mois, sans frais de démarrage. Les prix sont hors taxes et viennent du marché, pas de nos charges réelles.
- **Utilisateur actif :** dans le mois, la personne ouvre un contenu, passe un quiz ou interroge l'assistant (une simple connexion ne compte pas). Base annuelle estimée à la signature, relevé mensuel, point trimestriel, réajustement à 12 mois sur la moyenne, sans rattrapage.
- **Écart avec la plateforme actuelle :** le compteur d'actifs par mois **n'existe pas** et la définition n'est pas entièrement mesurable aujourd'hui (voir la feuille de route, point 16).
- **Autres prérequis cités par le dossier :** RGPD avant tout vrai salarié, contrat relu par un juriste, pas de promesse de financement OPCO sans vérification, hébergement adapté à un usage commercial, SSO et import SCORM absents.
- **IA comprise dans l'abonnement (option retenue le 2026-12-19, à confirmer) :** quota mensuel de parcours générés par entreprise ; clé API propre en option. Le dossier d'offres parle encore d'une IA facturée au client : à corriger quand l'offre sera validée. Prérequis avant de l'activer : cadre RGPD (Abiliteam devient sous-traitant, accord avec Anthropic), quota et suivi de consommation par organisme (non codés), clé unique de la plateforme à protéger.
- **Nom : Abiliteam** (choix de Mélissa, 2026-12-19). Domaine .fr signalé libre et .com pris (vérifiés les 7 et 8 décembre, à revérifier) ; marque à vérifier sur data.inpi.fr (classes 9, 41 et 42), le dossier note une proximité avec Abilways, acteur de la formation.

## Plus tard (hors périmètre)
- Vitrine multi-pages (offre, tarifs, à propos, blog)
- Paiement / abonnements, classes virtuelles
- SCORM / xAPI, notifications e-mail avancées, application mobile
- Sous-domaine par organisme, nom de domaine personnalisé

## Feuille de route vers la commercialisation
Classée par priorité. Marqueur : ⚠️ À REVOIR AVANT MISE EN VENTE. À traiter avec un développeur professionnel.

### Priorité 1 — Obligatoire avant tout pilote avec de vrais apprenants
1. ⚠️ **RGPD** : registre des traitements, information des personnes, droit d'accès / effacement (y compris tentatives de quiz et traces), durée de conservation, contrats de sous-traitance (Supabase, Vercel), politique de confidentialité, mentions légales du site.
2. ⚠️ **Sécurité** : audit de l'isolation entre organismes (règles RLS et fonctions SQL `submit_quiz_attempt`, `mark_content_done`, `track_course_time`), politique de mots de passe, double authentification, « mot de passe oublié », envoi automatique des invitations par e-mail (aujourd'hui : lien copié à la main), suppression définitive d'un compte (la désactivation existe, mais la base accepte encore le jeton d'une personne désactivée jusqu'à son expiration ; elle reste proposée dans les listes d'inscription et les groupes ; les exports CSV la conservent sans mention), audit des usages de la clé « secret » (dont `src/lib/team-data.ts`, qui lit les traces des équipes pour des managers non-personnel : vérifier le filtrage par `manager_id` et par organisme), limitation des tentatives de connexion, sauvegardes, journal d'accès.
3. ⚠️ **Comptes de démo** : mot de passe unique et simple, tables d'authentification alimentées par SQL direct : à supprimer avant toute mise en production.

### Priorité 2 — Avant la mise en vente
4. ⚠️ **Conformité Qualiopi et attestation** : format « NOM Prénom » de l'attestation à valider ; mentions de l'attestation et colonnes des exports à valider avec Mélissa et un auditeur ; registre numéroté des attestations émises ; signature électronique ; modèle personnalisable ; évaluations à chaud / à froid ; émargement.
5. ⚠️ **Fiabilité des traces** : le temps passé mesure la présence active à l'écran (approximation, pas une preuve d'assiduité) ; « contenu terminé » est déclaratif ; la règle d'avancement est à valider.
6. ⚠️ **Quiz** : règle de notation à valider (points partiels ? pondération ?) ; pas de banque de questions, de tirage aléatoire ni de chronomètre.
7. ⚠️ **Hébergement de production** : environnements séparés (test / production), supervision, plan de reprise, nom de domaine, sous-domaine par organisme, e-mails transactionnels.
8. ⚠️ **Fichiers** : suppression d'un module / parcours = PDF et anciens logos laissés dans le stockage ; un PDF est lisible par tout membre de l'organisme qui connaît son chemin (contrôle d'accès au niveau du parcours à ajouter) ; pas de redimensionnement ni d'analyse antivirus des fichiers envoyés ; WebP non géré dans le PDF.
9. ⚠️ **Page d'accueil publique** : textes commerciaux, tarifs, mentions légales, adresse de contact réelle.

### Priorité 3 — Qualité et croissance
10. ⚠️ **Accessibilité (RGAA)** : audit complet (contrastes des couleurs choisies par les organismes, navigation au clavier, lecteurs d'écran) ; thème clair uniquement (pas de mode sombre).
11. ⚠️ **Performance à l'échelle** : pagination des listes, index, mise en cache, volumétrie ; les règles d'accès (`can_access_course`, `is_enrolled`) sont des fonctions SQL appelées ligne par ligne, à mesurer avec beaucoup de données ; la liste des apprenants (inscriptions, groupes) n'est pas paginée.
12. ⚠️ **Tests de bout en bout** (Playwright) en plus des tests unitaires et des tests sur base réelle ; la mesure du temps passé n'est pas testée dans un navigateur.
13. ⚠️ **Dépendances de développement** : `npm audit` signale 5 vulnérabilités « high » dans l'outil de lint (`eslint-config-next` → `braces`), sans effet en production ; à traiter à la prochaine montée de version. Relevé du 2026-12-07 : 10 vulnérabilités (1 critique, 2 « high », 7 modérées), dont une « high » en production (`zod`, correctif disponible via `npm audit fix`).
14. ⚠️ **IA** : accord de sous-traitance et information RGPD pour l'envoi de documents à Anthropic ; mention des contenus générés par IA ; plafond et suivi de consommation par organisme ; durée d'exécution sur l'hébergeur ; coffre-fort pour les clés des clients ; assistant : limite de questions en mémoire (à mettre en base), la recherche par mots peut manquer un passage (recherche par le sens à envisager) ; PDF scannés non lus, qualité des réponses à évaluer sur un jeu de questions.
16. ⚠️ **Compteur d'utilisateurs actifs** (base de la facturation proposée, voir « Offre commerciale ») : aujourd'hui, ouvrir un contenu n'est pas tracé (seuls « terminé » et un temps cumulé par parcours existent, sans historique mensuel), et les questions à l'assistant ne sont pas enregistrées (par choix de confidentialité). Il faudra enregistrer un événement d'activité daté (sans contenu des questions), puis un relevé mensuel par organisme, exportable. À valider avec Mélissa avant de coder.
15. ⚠️ SCORM / xAPI · facturation et abonnements · CGV / CGU · notifications e-mail · application mobile.
