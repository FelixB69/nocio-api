# nocio-api

API de Nocio, le tableau de tickets qui aide un couple à organiser son mariage. NestJS, Clean Architecture, DDD et CQRS, PostgreSQL avec TypeORM. Le front est dans le dépôt `nocio-web`.

## Démarrer

Prérequis : Node 24 ou 26, pnpm 10, Docker.

```bash
pnpm install
pnpm dev
```

`pnpm dev` démarre Postgres (port 5434), applique les migrations et lance l’API sur http://localhost:3001. La documentation Swagger est sur [/docs](http://localhost:3001/docs) et le contrat JSON, consommé par `nocio-web`, sur `/docs-json`. Aucun `.env` n'est nécessaire : [.env.example](.env.example) liste les variables et leurs valeurs par défaut.

## Authentification

[Better Auth](https://better-auth.com) gère les comptes (email et mot de passe) et les sessions (cookie `HttpOnly`, 7 jours) sous `/api/auth` :

| Route                                    | Corps                       |
| ---------------------------------------- | --------------------------- |
| `POST /api/auth/sign-up/email`           | `{ name, email, password }` |
| `POST /api/auth/send-verification-email` | `{ email }`                 |
| `POST /api/auth/sign-in/email`           | `{ email, password }`       |
| `POST /api/auth/sign-out`                |                             |
| `GET /api/auth/get-session`              |                             |
| `POST /api/auth/request-password-reset`  | `{ email }`                 |
| `POST /api/auth/reset-password`          | `{ token, newPassword }`    |

L’inscription n’ouvre pas de session : elle envoie un lien de confirmation, valable une heure. Tant que l’email n’est pas confirmé, la connexion répond 403 `EMAIL_NOT_VERIFIED` et envoie un nouveau lien.

Choisir un nouveau mot de passe passe aussi par un lien reçu par email, valable une heure. Toutes les sessions du compte sont alors fermées.

Les emails partent par le serveur SMTP de `SMTP_URL`, au nom de `MAIL_FROM`. Sans `SMTP_URL`, en local, ils s’affichent dans la console de l’API : le lien s’y copie.

Une fois connecté, l’utilisateur n’a pas encore de mariage. Il en crée un, ou rejoint celui de l’autre :

| Route                | Rôle                                                                                                           |
| -------------------- | -------------------------------------------------------------------------------------------------------------- |
| `POST /wedding`      | Crée un mariage et y rattache l’utilisateur                                                                    |
| `GET /wedding`       | Donne `{ id, invitationCode, date, maxBudgetInCents, memberNames }` ; le code se partage avec l’autre personne |
| `PATCH /wedding`     | Change ce qui est cité parmi `date` (`2027-06-19`) et `maxBudgetInCents`, ou l’efface avec `null`              |
| `POST /wedding/join` | Rejoint un mariage avec `{ invitationCode }`                                                                   |

Le tableau, les tickets, les catégories, les invités, les tables et le budget sont ceux du mariage de l’utilisateur connecté. Pour retrouver les données d’exemple avec son compte, lancer `pnpm seed` puis rejoindre le mariage avec le code affiché.

`GET /users/me` renvoie l’utilisateur connecté. Toute route exige une session, sauf celles d’un contrôleur marqué `@AllowAnonymous()`. En production, définir `NODE_ENV=production`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `SMTP_URL` et `MAIL_FROM`.

## Invités

Les invités sont réunis en groupes, une ou plusieurs personnes invitées ensemble. Chacune a sa réponse : `PENDING`, `ATTENDING` ou `DECLINED`.

| Route                             | Rôle                                                                                                                                            |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /guest-groups`               | Donne tous les groupes avec leurs invités                                                                                                       |
| `POST /guest-groups`              | Crée un groupe avec `{ name, guests: [{ name }] }`                                                                                              |
| `PATCH /guest-groups/:id`         | Renomme le groupe avec `{ name }`, renomme ou ajoute des invités avec `{ guests: [{ id?, name }] }`, en retire avec `{ removedGuestIds: [id] }` |
| `PATCH /guest-groups/:id/answers` | Note des réponses avec `{ answers: [{ guestId, status }] }`                                                                                     |
| `DELETE /guest-groups/:id`        | Supprime le groupe et ses invités                                                                                                               |

## Tables

Une table a un nom et de 2 à 20 places. Un invité est à une seule table au plus. La table des mariés, unique, leur réserve deux places.

| Route                                | Rôle                                                                        |
| ------------------------------------ | --------------------------------------------------------------------------- |
| `GET /tables`                        | Donne les tables avec les ids de leurs invités, celle des mariés en premier |
| `POST /tables`                       | Crée une table avec `{ name, seatCount, isCoupleTable? }`                   |
| `PATCH /tables/:id`                  | Change ce qui est cité parmi `name`, `seatCount` et `isCoupleTable`         |
| `DELETE /tables/:id`                 | Supprime la table, ses invités n'ont plus de place                          |
| `POST /tables/:id/guests`            | Place des invités avec `{ guestIds }`, ils quittent leur table précédente   |
| `DELETE /tables/:id/guests/:guestId` | Libère la place d'un invité                                                 |

## Budget

Une dépense (`budget-item`), comme le traiteur, a une estimation facultative et des devis (`quotes`). Son montant prévu est celui du devis retenu, sinon l'estimation. Le premier devis ajouté est retenu tout seul. Tous les montants sont en centimes, toutes taxes comprises.

| Route                                      | Rôle                                                                                         |
| ------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `GET /budget-items`                        | Donne les dépenses avec leurs devis, dans l'ordre de création                                |
| `POST /budget-items`                       | Crée une dépense avec `{ name, estimateInCents? }`                                           |
| `PATCH /budget-items/:id`                  | Change ce qui est cité parmi `name`, `estimateInCents` et `selectedQuoteId`, le devis retenu |
| `DELETE /budget-items/:id`                 | Supprime la dépense et ses devis                                                             |
| `POST /budget-items/:id/quotes`            | Ajoute un devis avec `{ vendorName, fixedPriceInCents, pricePerPersonInCents }`              |
| `PATCH /budget-items/:id/quotes/:quoteId`  | Change ce qui est cité du devis                                                              |
| `DELETE /budget-items/:id/quotes/:quoteId` | Supprime le devis ; s'il était retenu, l'estimation compte de nouveau                        |

## Variables de production

[.env.production.example](.env.production.example) est le modèle du `.env` du serveur :

| Variable             | Valeur                                                                                             |
| -------------------- | -------------------------------------------------------------------------------------------------- |
| `DB_PASSWORD`        | `openssl rand -hex 24`                                                                             |
| `BETTER_AUTH_SECRET` | `openssl rand -base64 32`, 32 caractères minimum                                                   |
| `SMTP_URL`           | `smtps://user:password@host:465`, utilisateur et mot de passe encodés (`@` devient `%40`)          |
| `MAIL_FROM`          | `Nocio <noreply@nocio.felixberger.fr>`, sur un domaine qui autorise ce serveur d'envoi (SPF, DKIM) |
| `BACKUP_REMOTE`      | Facultatif : destination rclone des sauvegardes, par exemple `nocio-backup:`                       |

## Commandes

| Commande                                      | Rôle                                                                                              |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `pnpm lint`, `pnpm typecheck`, `pnpm format`  | Qualité du code                                                                                   |
| `pnpm test`                                   | Tests unitaires, sans base ni Docker                                                              |
| `pnpm test:e2e`                               | Tests de bout en bout sur une base dédiée (port 5435)                                             |
| `pnpm migration:generate <Nom>`               | Génère une migration depuis les entités                                                           |
| `pnpm migration:run`, `pnpm migration:revert` | Applique les migrations, ou annule la dernière                                                    |
| `pnpm seed`                                   | Ajoute des catégories, des tickets, des invités, des tables et un budget d’exemple, sans doublons |
| `pnpm db:down`                                | Arrête Postgres sans effacer les données                                                          |

Une migration déjà commitée ne se modifie jamais : on en ajoute une autre.

## Sauvegardes

Elles sont manuelles. En production, `scripts/backup.sh` enregistre la base dans `~/nocio-backups/nocio.dump`. Si `BACKUP_REMOTE` est défini dans `.env`, il la copie aussi avec rclone hors du serveur. Chaque sauvegarde remplace la précédente, sauf si elle échoue.

`scripts/restore.sh ~/nocio-backups/nocio.dump` remplace la base par la sauvegarde, après confirmation. L'ancienne base est renommée `nocio_before_<date>`, pas supprimée.

## Consulter la base de production

Postgres n'écoute que sur `127.0.0.1:5432` du serveur. S'y connecter par un tunnel SSH, avec l'utilisateur et la base `nocio` et le `DB_PASSWORD` du `.env`.

## Licence

Tous droits réservés. Le code est public pour consultation uniquement : toute copie, modification, diffusion ou exploitation sans accord écrit est interdite et peut constituer une contrefaçon. Voir [LICENSE](LICENSE).
