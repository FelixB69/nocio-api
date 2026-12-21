# nocio-api

API de Nocio, le tableau de tickets qui aide un couple à organiser son mariage. NestJS, Clean Architecture, DDD et CQRS, PostgreSQL avec TypeORM. Le front est dans le dépôt `nocio-web`.

## Démarrer

Prérequis : Node 24 ou 26, pnpm 10, Docker.

```bash
pnpm install
pnpm dev
```

`pnpm dev` démarre Postgres (port 5434), applique les migrations et lance l’API sur http://localhost:3001. La documentation Swagger est sur [/docs](http://localhost:3001/docs) et le contrat JSON, consommé par `nocio-web`, sur `/docs-json`. Aucun `.env` n'est nécessaire : [.env.example](.env.example) liste les variables et leurs valeurs par défaut.

## Commandes

| Commande                                      | Rôle                                                                   |
| --------------------------------------------- | ---------------------------------------------------------------------- |
| `pnpm lint`, `pnpm typecheck`, `pnpm format`  | Qualité du code                                                        |
| `pnpm test`                                   | Tests unitaires, sans base ni Docker                                   |
| `pnpm test:e2e`                               | Tests de bout en bout sur une base dédiée (port 5435)                  |
| `pnpm migration:generate <Nom>`               | Génère une migration depuis les entités                                |
| `pnpm migration:run`, `pnpm migration:revert` | Applique les migrations, ou annule la dernière                         |
| `pnpm seed`                                   | Ajoute des catégories et des tickets d’exemple, sans créer de doublons |
| `pnpm db:down`                                | Arrête Postgres sans effacer les données                               |

Une migration déjà commitée ne se modifie jamais : on en ajoute une autre.
