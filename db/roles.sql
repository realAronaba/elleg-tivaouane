-- Rôles PostgreSQL à moindre privilège pour la production.
-- À exécuter UNE FOIS, en tant qu'administrateur de la base, après avoir remplacé les deux mots de passe
-- par des chaînes aléatoires d'au moins 24 caractères (ex. : node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))").
-- Ne jamais commiter les vrais mots de passe.
--
--   elleg_migration : propriétaire du schéma, utilisé seulement par « npm run db:migrate » et « db:seed ».
--   elleg_app       : utilisé par l'application ; lit et écrit les données, ne peut ni créer ni supprimer de table.

CREATE ROLE elleg_migration LOGIN PASSWORD 'REMPLACER_MOT_DE_PASSE_MIGRATION';
CREATE ROLE elleg_app LOGIN PASSWORD 'REMPLACER_MOT_DE_PASSE_APP';

-- Remplacer elleg_tivaouane par le nom réel de la base si besoin.
GRANT CONNECT ON DATABASE elleg_tivaouane TO elleg_app, elleg_migration;
ALTER SCHEMA public OWNER TO elleg_migration;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO elleg_app;

-- Si les tables existent déjà (créées avec « postgres »), les confier au rôle de migration :
--   REASSIGN OWNED BY postgres TO elleg_migration;   -- uniquement dans une base dédiée à ËLLËG

-- Droits de l'application sur les tables actuelles et futures.
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO elleg_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO elleg_app;
ALTER DEFAULT PRIVILEGES FOR ROLE elleg_migration IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO elleg_app;
ALTER DEFAULT PRIVILEGES FOR ROLE elleg_migration IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO elleg_app;

-- L'application n'a pas à modifier l'historique des migrations ni effacer le journal d'audit.
REVOKE INSERT, UPDATE, DELETE ON schema_migrations FROM elleg_app;
REVOKE UPDATE, DELETE ON audit_log FROM elleg_app;

-- Une requête de plus de 10 secondes est interrompue.
ALTER ROLE elleg_app SET statement_timeout = '10s';
