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

- **Erreurs levées, pas de `Result`** : chaque erreur étend une famille (`InvalidInputError`, `NotFoundError`, `ConflictError`) que le filtre global traduit en 400, 404 ou 409. Leurs messages sont en français, pour être affichés tels quels.
- **`position` d'un déplacement** : c'est l'index dans la colonne d'arrivée une fois le ticket retiré de sa place actuelle. Une valeur trop grande place le ticket en bas ; une valeur négative ou non entière est refusée.
- **Tickets décalés** : ils n'émettent pas d'event et leur `updatedAt` ne change pas, seul le ticket déplacé est modifié.
- **Description vide** : elle est enregistrée comme `null`.
- **Nom de catégorie** : 50 caractères maximum.
- **Palette** : neuf clés (`GRAY`, `RED`, …). Le front choisit les teintes.

## Phase 3 : persistance

- **Un verrou par mariage** : toute écriture prend un verrou consultatif Postgres, le temps de sa transaction (`WeddingTransaction`). Verrouiller les tickets ne suffit pas : une colonne vide n'a aucune ligne à verrouiller. Les tickets des colonnes touchées sont verrouillés en plus.
- **Contrainte unique différée sur `(wedding_id, status, position)`** : la base refuse deux tickets à la même place, mais seulement à la fin de la transaction.
- **Index sur `lower(name)`** : il est déclaré sur l'entité avec `synchronize: false`. `migration:generate` ne le supprime donc pas (vérifié : aucune différence détectée).
- **`typeorm-transactional`** : les repositories rejoignent la transaction en cours sans recevoir de paramètre.
- **Seed** : les catégories sont reconnues par leur nom, les tickets par un id fixe. Il ajoute ce qui manque et ne modifie rien.

## Phase 4 : cas d'usage

- **`description` et `categoryId` en `PATCH`** : un champ absent ne change pas, `null` l'efface.
- **Suppression d'un ticket** : la colonne est renumérotée dans la même transaction.
- **`updatedAt` des tickets d'une catégorie supprimée** : il ne change pas, c'est la clé étrangère qui retire la catégorie.
- **Repositories en mémoire** : ils sont dans `infrastructure/repositories/`, à côté des versions TypeORM. Ils stockent des lignes et non des agrégats : un oubli de `save` fait échouer les tests.

## Phase 5 : API HTTP

- **Codes de retour** : `POST` répond 201 avec `{ id }`, `PATCH` et `DELETE` répondent 204. Une commande ne renvoie jamais plus que l'id créé.
- **Validation en deux temps** : les DTO vérifient la forme (`REQUEST.VALIDATION_FAILED`, avec le détail par champ), le domaine vérifie les règles (`TICKET.TITLE_REQUIRED`, …). Les deux répondent 400.
- **Champ inconnu** : il est refusé (400) plutôt qu'ignoré.
- **Identifiant mal formé** : 400 `ID.INVALID`. Un identifiant valide mais inconnu répond 404.
- **Base e2e** : les tests vident les tables et refusent donc toute base dont le nom ne finit pas par `_test`.
