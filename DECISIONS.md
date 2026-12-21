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
