# Décisions

Choix faits quand le cahier des charges laissait la question ouverte.

## Phase 1 : socle

- **TypeScript 6.0, pas 7** : `@nestjs/swagger` et `typescript-eslint` n'acceptent pas encore la version 7.
- **Sortie CommonJS** : Nest 12 est publié en ESM, mais Node 24+ le charge avec `require`. Cela évite les extensions `.js` dans les imports.
- **Vitest plutôt que Jest** : Jest gère mal les paquets ESM de Nest 12. SWC y produit les métadonnées des décorateurs.
- **class-validator plutôt que Zod** : `nestjs-zod` ne déclare pas de support de Nest 12.
- **Configuration sans `@nestjs/config`** : le CLI TypeORM et le seed ont besoin des mêmes valeurs hors de Nest. Une fonction `loadConfig()` sert partout.
- **Ports Postgres 5434 et 5435** : le port 5432 est souvent déjà pris. Ils n'écoutent que sur `127.0.0.1`.
- **Base de test en mémoire (`tmpfs`)** : elle est jetable et plus rapide.
- **Stratégie de nommage maison** : `typeorm-naming-strategies` ne supporte pas TypeORM 1.
- **Frontières des couches vérifiées par ESLint** : `domain/` et `application/` ne peuvent pas importer TypeORM ni les couches externes.

## Phase 2 : domaine

- **Erreurs levées, pas de `Result`** : chaque erreur étend une famille (`InvalidInputError`, `NotFoundError`, `ConflictError`) que le filtre global traduit en 400, 404 ou 409. Leurs messages sont en anglais, pour les développeurs : le front affiche sa propre traduction à partir du `code`.
- **`position` d'un déplacement** : c'est l'index dans la colonne d'arrivée une fois le ticket retiré de sa place actuelle. Une valeur trop grande place le ticket en bas ; une valeur négative ou non entière est refusée.
- **Tickets décalés** : ils n'émettent pas d'event et leur `updatedAt` ne change pas, seul le ticket déplacé est modifié.
- **Description vide** : elle est enregistrée comme `null`.
- **Échéance d'un ticket** : un jour sans heure ni fuseau, facultatif, comme la date du mariage. Un jour passé est accepté, sinon un ticket en retard ne se modifierait plus. L'API ne dit pas qu'un ticket est en retard : « aujourd'hui » dépend du fuseau de l'utilisateur. L'échéance ne change pas l'ordre des colonnes, qui reste manuel.
- **Nom de catégorie** : 50 caractères maximum.
- **Palette** : neuf clés (`GRAY`, `RED`, …). Le front choisit les teintes.

## Phase 3 : persistance

- **Un verrou par mariage** : toute écriture prend un verrou consultatif Postgres, le temps de sa transaction (`WeddingTransaction`). Verrouiller les tickets ne suffit pas : une colonne vide n'a aucune ligne à verrouiller. Les tickets des colonnes touchées sont verrouillés en plus.
- **Contrainte unique différée sur `(wedding_id, status, position)`** : la base refuse deux tickets à la même place, mais seulement à la fin de la transaction.
- **Index sur `lower(name)`** : il est déclaré sur l'entité avec `synchronize: false`. `migration:generate` ne le supprime donc pas (vérifié : aucune différence détectée).
- **`typeorm-transactional`** : les repositories rejoignent la transaction en cours sans recevoir de paramètre.
- **Seed** : les catégories sont reconnues par leur nom, les tickets par un id fixe. Il ajoute ce qui manque et ne modifie rien.

## Phase 4 : cas d'usage

- **`description`, `dueDate` et `categoryId` en `PATCH`** : un champ absent ne change pas, `null` l'efface.
- **Suppression d'un ticket** : la colonne est renumérotée dans la même transaction.
- **`updatedAt` des tickets d'une catégorie supprimée** : il ne change pas, c'est la clé étrangère qui retire la catégorie.
- **Repositories en mémoire** : ils sont dans `infrastructure/repositories/`, à côté des versions TypeORM. Ils stockent des lignes et non des agrégats : un oubli de `save` fait échouer les tests.

## Phase 5 : API HTTP

- **Codes de retour** : `POST` répond 201 avec `{ id }`, `PATCH` et `DELETE` répondent 204. Une commande ne renvoie jamais plus que l'id créé.
- **Validation en deux temps** : les DTO vérifient la forme (`REQUEST.VALIDATION_FAILED`, avec le détail par champ), le domaine vérifie les règles (`TICKET.TITLE_REQUIRED`, …). Les deux répondent 400.
- **Champ inconnu** : il est refusé (400) plutôt qu'ignoré.
- **Identifiant mal formé** : 400 `ID.INVALID`. Un identifiant valide mais inconnu répond 404.
- **Base e2e** : les tests vident les tables et refusent donc toute base dont le nom ne finit pas par `_test`.

## Utilisateurs et authentification

- **Better Auth, sans couche domaine** : la bibliothèque porte les règles des comptes et des sessions. Le contexte `user` ne contient que sa configuration, ses tables, le texte de ses emails et `GET /users/me`. Pas de commande CQRS pour envoyer un email : c'est Better Auth qui en décide.
- **Tables créées par nos migrations TypeORM**, pas par le CLI de Better Auth : une seule chaîne de migrations. Un test e2e vérifie que le schéma est bien celui que Better Auth attend, y compris après une mise à jour.
- **Migration obligatoire avant le démarrage** : Better Auth contrôle le schéma. S'il manque une table, toutes les routes répondent 500.
- **Session exigée par défaut** : une nouvelle route est protégée sans rien écrire. `@AllowAnonymous()` ouvre une route ; aucune ne l'est aujourd'hui, à part celles de Better Auth et la documentation.
- **Secret** : une valeur locale par défaut évite le `.env`. L'API refuse de démarrer sans `BETTER_AUTH_SECRET` si `NODE_ENV` vaut `production`.
- **Erreurs de `/api/auth`** : elles ont aussi un `code` et un `message` en anglais.
- **Pas encore fait** : connexion Google.

## Emails du compte

- **Aucune session avant la confirmation** : l'API la refuse, le front n'a rien à contrôler.
- **Le lien de confirmation n'ouvre pas de session** : il faut encore le mot de passe.
- **Compte créé par un inconnu avec l'adresse d'un autre** : le propriétaire de l'adresse choisit un nouveau mot de passe. L'ancien ne sert plus et toutes les sessions sont fermées.
- **Durée des liens** : une heure, pour la confirmation comme pour le mot de passe.
- **Email déjà utilisé** : l'inscription répond comme pour un nouveau compte, pour ne pas révéler qui est inscrit. Le propriétaire de l'adresse reçoit un email qui lui propose de choisir un nouveau mot de passe.
- **Comptes créés avant cette étape** : ils ne sont pas confirmés d'office. Leur prochaine connexion envoie le lien. Les sessions déjà ouvertes restent valables.
- **Prénom absent des emails** : il est libre, il permettrait d'envoyer un texte de son choix à un inconnu.
- **Envoi en arrière-plan** : l'attendre révélerait, par le temps de réponse, quels emails ont un compte. Un échec est écrit dans les logs. Seul le renvoi du lien de confirmation attend et signale l'échec.
- **Limite d'envoi** : par minute et par adresse IP, 5 inscriptions, 5 connexions, 3 renvois du lien et 3 demandes de mot de passe. En production seulement (réglage de Better Auth).
- **SMTP plutôt que l'API d'un fournisseur** : en changer ne demande que de modifier `SMTP_URL`. En production, l'API refuse de démarrer sans lui.

## Mariages

- **Un utilisateur a zéro ou un mariage** : une colonne `users.wedding_id`, sans table de membres ni rôles. Les deux personnes ont les mêmes droits.
- **Créer ou rejoindre, après l'inscription** : rien n'est créé automatiquement, sinon la deuxième personne aurait un mariage vide à abandonner.
- **Code d'invitation** : un UUID, permanent et réutilisable. Il ne se révoque pas encore.
- **Pas de changement de mariage** : 409 si l'utilisateur en a déjà un. Il perdrait sinon l'accès à ses tickets.
- **`weddingId` refusé par Better Auth** (`input: false`) : seul un code d'invitation donne accès à un mariage.
- **Sans mariage** : le tableau répond 404 `WEDDING.NOT_FOUND`.
- **Le mariage vient toujours de la session** (`CurrentWeddingId`), jamais de la requête.
- **Tickets et catégories liés à `weddings`** par une clé étrangère. La migration crée d'abord le mariage des données qui existaient avant cette table.
- **Prénoms des mariés** (`memberNames`) : ce sont ceux des comptes liés au mariage, rien de plus à saisir. Le compte le plus ancien vient en premier, pour que les deux personnes voient le même ordre. Quiconque rejoint le mariage avec le code y figure, même un témoin : il faudra des rôles, ou des prénoms saisis dans le mariage, si cela gêne.
- **Date du mariage** : un jour sans heure ni fuseau (`date` en base, `2027-06-19` dans l'API), facultatif. L'API vérifie qu'il existe, mais accepte un jour passé : « aujourd'hui » dépend du fuseau de l'utilisateur, c'est le front qui le contrôle.

## Invités

- **`GuestGroup`, pas `Invitation`** : le code d'invitation sert déjà à rejoindre un mariage.
- **Le groupe est l'agrégat** : il réunit les personnes invitées ensemble, de 1 à 20. Chacune a sa réponse, car l'une peut venir sans l'autre, et aura sa place dans le plan de table.
- **Nom du groupe obligatoire**, 80 caractères maximum, même pour une personne seule. Deux groupes peuvent porter le même.
- **Groupes créés avant ce nom** : la migration leur donne les prénoms de leurs invités, « Samir et Chloé », ou celui du premier si la liste dépasse 80 caractères.
- **Un seul champ `name` par invité**, 80 caractères maximum : « Mamie Jo » ou « Cousine Margaux » n'entrent pas dans prénom et nom. Deux invités peuvent porter le même.
- **Les mariés ne sont pas des invités** : ils ne comptent pas dans la liste.
- **`PATCH /guest-groups/:id` ne touche qu'à ce qui est cité** : sans `name`, le groupe garde son nom. Pour les invités, avec `id` il renomme, sans `id` il ajoute, `removedGuestIds` retire. Une liste complète effacerait l'invité que l'autre personne vient d'ajouter.
- **Retirer un invité déjà retiré** : ce n'est pas une erreur. Renommer un invité inconnu, ou noter sa réponse, répond 404 et ne change rien d'autre.
- **Dernier invité** : le retirer répond 400 `GUEST_GROUP.EMPTY`, il faut supprimer le groupe.
- **Réponses à part**, dans `PATCH /guest-groups/:id/answers` : corriger un nom n'écrase pas une réponse notée entre-temps. La future page de réponse des invités pourra utiliser la même commande.
- **Pas de décompte dans l'API** : la liste est toujours complète, le front compte.
- **Tri par nom de groupe**, selon les règles du français, dans l'API et non en SQL : il ne dépend pas de la configuration de la base.
- **Erreurs dans une liste** : `details` donne le chemin du champ, par exemple `guests.1.name`.

## Pièges

Le code ne contient aucun commentaire : ce qui surprend est expliqué ici.

- **Corps des requêtes** : Better Auth lit le corps brut. L'analyse de Nest est donc désactivée dans `main.ts`, le module de Better Auth s'en charge pour les autres routes.
- **CORS** : réglé une seule fois dans `configureApp`, d'où `disableTrustedOriginsCors`.
- **`database.module.ts`** : Nest rappelle la fabrique quand une connexion échoue, et enregistrer deux fois la même source dans `typeorm-transactional` lève une erreur.
- **`CAST(ticket.dueDate AS text)`** : `getRawMany` contourne les conversions de TypeORM, et le pilote Postgres transforme alors un jour en `Date` à minuit, heure du serveur. En JSON, il pourrait reculer d'un jour. TypeORM ne reconnaît pas `ticket.dueDate::text`.
- **`migration-generate.sh`** : TypeORM importe ses types comme des valeurs, ce que Node refuse. Le script corrige l'import.
- **Erreurs d'analyse du corps** : celles d'Express ne sont pas des `HttpException`, mais elles ont un `status`.
- **Tests e2e** : une seule base partagée, donc un fichier à la fois.
- **`Relation<BudgetItemEntity>`** : `BudgetItemEntity` et `QuoteEntity` s'importent l'une l'autre. Sans ce type, charger la première avant la seconde lève « Cannot access before initialization ».
- **Contrainte d'exclusion sur `quotes`** : elle garantit un seul devis retenu par dépense. Un index unique partiel ne peut pas être différé et refuserait l'échange de deux devis, selon l'ordre des `UPDATE`. Une clé étrangère de la dépense vers son devis créerait un cycle que TypeORM refuse à l'enregistrement.

## Tables

- **`SeatingTable` dans le code, `/tables` dans l'API** : « table » seul se confond avec les tables de la base.
- **Une table, pas une chaise** : on sait qui est à quelle table, pas à côté de qui. `position` ne garde que l'ordre d'arrivée, pour un affichage stable.
- **De 2 à 20 places** : le symbole demande au moins deux dragées. Nom de 20 caractères maximum, car il s'écrit au centre de la fleur.
- **Table des mariés** : une seule par mariage, vérifiée sous le verrou du mariage et par un index unique partiel. Les mariés ne sont pas des invités : deux places leur sont réservées, sans ligne dans `seats`.
- **`seats` a l'invité pour clé primaire** : la base elle-même refuse qu'un invité soit à deux tables. Supprimer un invité ou une table supprime la ligne.
- **Places manquantes** : 409 `TABLE.NOT_ENOUGH_SEATS`, avec les places de la table et celles qu'il faudrait. Rien ne change, même si une partie des invités tenait. La même erreur sert pour placer, réduire les places ou choisir la table des mariés.
- **Placer un invité déjà assis ailleurs** le déplace, dans la même transaction.
- **Qui peut être placé** : ceux qui viennent et ceux qui n'ont pas encore répondu. Placer quelqu'un qui ne vient pas répond 409 `TABLE.GUEST_DECLINED`.
- **Un invité qui décline perd sa place**, et ne la retrouve pas s'il change d'avis : elle a pu être donnée. Cela se fait dans la transaction de la réponse (`SeatReleaser`) et non par un event, qui n'est pas attendu : le front lirait un plan périmé juste après.
- **`GET /tables` ne donne que les ids des invités** : le front a déjà la liste, avec les noms et les réponses.

## Budget

- **Montants en centimes entiers**, toutes taxes comprises, un million d'euros maximum. L'unité est dans le nom (`estimateInCents`) pour ne pas la confondre avec des euros.
- **Budget maximum sur le mariage**, comme la date : c'est un réglage du couple, facultatif. Il n'empêche rien, l'API accepte de le dépasser.
- **La dépense (`BudgetItem`) est l'agrégat** : elle porte ses devis et celui qui est retenu. Supprimer le devis retenu fait revenir à l'estimation.
- **Le premier devis d'une dépense est retenu tout seul** : un vrai prix vaut mieux qu'une estimation, et le total réagit tout de suite. Les suivants ne changent rien, le couple choisit.
- **Dépenses séparées des catégories du tableau** : « Administratif » n'a pas de coût, et supprimer une catégorie ne doit pas toucher au budget.
- **Deux prix par devis**, un fixe et un par personne, qui s'additionnent. L'un des deux peut valoir 0, pas les deux.
- **L'API ne calcule pas les totaux** : ils dépendent du nombre de personnes, que le front connaît par la liste des invités et fera varier dans la simulation.
- **Deux dépenses peuvent porter le même nom**, comme les groupes d'invités.
