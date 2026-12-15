-- Compteurs pour limiter le spam des formulaires publics et les essais de connexion.
-- La clé contient un type d'action et une adresse IP hachée (jamais en clair) ou un e-mail.
CREATE TABLE IF NOT EXISTS rate_limits (
  cle   text PRIMARY KEY,
  debut timestamptz NOT NULL DEFAULT now(),
  n     integer NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS rate_limits_debut_idx ON rate_limits (debut);
