-- ËLLËG Tivaouane — schéma initial
-- Socle unique (catalogue, contributions, fiches) exposé par plusieurs pages, sans doublon de saisie.

CREATE TABLE quartiers (
  id          serial PRIMARY KEY,
  nom         text NOT NULL UNIQUE
);

-- ---------- Comptes du back-office (RBAC) ----------
CREATE TABLE users (
  id            serial PRIMARY KEY,
  email         text NOT NULL UNIQUE,
  nom           text NOT NULL,
  password_hash text NOT NULL,
  role          text NOT NULL CHECK (role IN ('admin', 'moderateur', 'animateur', 'pedagogique', 'referent')),
  actif         boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
  id          text PRIMARY KEY,
  user_id     integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at  timestamptz NOT NULL
);

CREATE TABLE audit_log (
  id          bigserial PRIMARY KEY,
  user_id     integer REFERENCES users(id) ON DELETE SET NULL,
  action      text NOT NULL,
  cible       text,
  details     jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- ---------- Citoyen : idées et besoins de quartier ----------
CREATE SEQUENCE idea_ref_seq START 1;

CREATE TABLE ideas (
  id               serial PRIMARY KEY,
  reference        text NOT NULL UNIQUE DEFAULT ('CIT-' || lpad(nextval('idea_ref_seq')::text, 3, '0')),
  titre            text NOT NULL,
  probleme         text NOT NULL,
  solution         text,
  besoins          text,
  theme            text NOT NULL,
  quartier_id      integer REFERENCES quartiers(id),
  auteur_nom       text NOT NULL,
  auteur_contact   text,                       -- jamais affiché publiquement
  statut           text NOT NULL DEFAULT 'deposee'
                   CHECK (statut IN ('deposee', 'en_discussion', 'a_l_etude', 'retenue', 'a_reformuler', 'non_retenue')),
  moderation       text NOT NULL DEFAULT 'en_attente' CHECK (moderation IN ('en_attente', 'publiee', 'masquee')),
  moderation_motif text,
  reponse_titre    text,
  reponse_texte    text,
  charte_acceptee  boolean NOT NULL,
  soutiens         integer NOT NULL DEFAULT 0,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  decided_at       timestamptz,
  CHECK (charte_acceptee)
);

-- Grille publique de qualification (8 critères, section 9.2 du cahier des charges)
CREATE TABLE idea_qualifications (
  id          serial PRIMARY KEY,
  idea_id     integer NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
  user_id     integer REFERENCES users(id) ON DELETE SET NULL,
  criteres    jsonb NOT NULL,      -- { utilite: 0-3, inclusion: 0-3, ... }
  avis        text,
  decision    text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE idea_supports (
  idea_id     integer NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
  visitor_id  text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (idea_id, visitor_id)
);

-- ---------- Cap sur Demain : réflexions et propositions ----------
CREATE TABLE reflections (
  id           serial PRIMARY KEY,
  theme        text NOT NULL,
  type         text NOT NULL CHECK (type IN ('reflexion', 'proposition')),
  titre        text NOT NULL,
  contenu      text NOT NULL,
  auteur_nom   text NOT NULL,
  auteur_contact text,
  quartier_id  integer REFERENCES quartiers(id),
  statut       text NOT NULL DEFAULT 'en_debat' CHECK (statut IN ('en_debat', 'synthese_prete', 'restituee')),
  synthese     text,
  moderation   text NOT NULL DEFAULT 'en_attente' CHECK (moderation IN ('en_attente', 'publiee', 'masquee')),
  moderation_motif text,
  charte_acceptee boolean NOT NULL CHECK (charte_acceptee),
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- Commentaires (Citoyen) et contributions (Cap sur Demain), modérés avant publication
CREATE TABLE comments (
  id           serial PRIMARY KEY,
  cible_type   text NOT NULL CHECK (cible_type IN ('idea', 'reflection')),
  cible_id     integer NOT NULL,
  auteur_nom   text NOT NULL,
  contenu      text NOT NULL,
  moderation   text NOT NULL DEFAULT 'en_attente' CHECK (moderation IN ('en_attente', 'publiee', 'masquee')),
  moderation_motif text,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX comments_cible_idx ON comments (cible_type, cible_id);

-- ---------- Academy : catalogue unique des formations ----------
CREATE TABLE formations (
  id              serial PRIMARY KEY,
  slug            text NOT NULL UNIQUE,
  titre           text NOT NULL,
  sujet           text NOT NULL,             -- numerique, employabilite, entrepreneuriat, citoyennete...
  digital         boolean NOT NULL DEFAULT false, -- vue Tivaouane Connect
  niveau          text NOT NULL,
  resume          text NOT NULL,
  -- 9 attributs obligatoires (section 08)
  public_cible    text NOT NULL,
  prerequis       text NOT NULL,
  objectifs       text NOT NULL,
  modalite        text NOT NULL CHECK (modalite IN ('presentiel', 'distanciel', 'hybride')),
  duree_minutes   integer NOT NULL,
  calendrier      text NOT NULL,
  lieu            text NOT NULL,
  animateurs      text NOT NULL,
  evaluation      text NOT NULL,
  accompagnement  text NOT NULL,
  auteur          text NOT NULL,
  places          integer,
  publiee         boolean NOT NULL DEFAULT true,
  validee_par     integer REFERENCES users(id) ON DELETE SET NULL,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE lessons (
  id            serial PRIMARY KEY,
  formation_id  integer NOT NULL REFERENCES formations(id) ON DELETE CASCADE,
  ordre         integer NOT NULL,
  titre         text NOT NULL,
  contenu       text NOT NULL,
  duree_minutes integer NOT NULL DEFAULT 8,
  UNIQUE (formation_id, ordre)
);

CREATE TABLE quiz_questions (
  id            serial PRIMARY KEY,
  formation_id  integer NOT NULL REFERENCES formations(id) ON DELETE CASCADE,
  ordre         integer NOT NULL,
  question      text NOT NULL,
  choix         jsonb NOT NULL,   -- ["A...", "B...", ...]
  bonne_reponse integer NOT NULL,
  explication   text
);

CREATE TABLE enrollments (
  id               serial PRIMARY KEY,
  code             text NOT NULL UNIQUE,      -- code personnel de suivi (sans compte)
  formation_id     integer NOT NULL REFERENCES formations(id) ON DELETE CASCADE,
  nom              text NOT NULL,
  contact          text,
  quartier_id      integer REFERENCES quartiers(id),
  visitor_id       text,
  lecons_terminees integer[] NOT NULL DEFAULT '{}',
  auto_eval_avant  integer,                   -- 1 à 5
  auto_eval_apres  integer,
  quiz_score       integer,
  quiz_total       integer,
  termine_le       timestamptz,
  consentement     boolean NOT NULL DEFAULT false,
  created_at       timestamptz NOT NULL DEFAULT now()
);

-- ---------- Services : annuaire vérifié ----------
CREATE TABLE services (
  id            serial PRIMARY KEY,
  reference     text NOT NULL UNIQUE,
  titre         text NOT NULL,
  domaine       text NOT NULL,
  resume        text NOT NULL,
  guichet       text NOT NULL,
  pieces        jsonb NOT NULL DEFAULT '[]',
  etapes        jsonb NOT NULL DEFAULT '[]',
  horaires      text,
  contact       text,
  source        text NOT NULL,
  referent      text NOT NULL,
  verifie_le    date NOT NULL,
  publiee       boolean NOT NULL DEFAULT true,
  updated_at    timestamptz NOT NULL DEFAULT now(),
  recherche     tsvector GENERATED ALWAYS AS (
                  to_tsvector('french', titre || ' ' || resume || ' ' || domaine || ' ' || guichet || ' ' || coalesce(pieces::text, '') || ' ' || coalesce(etapes::text, ''))
                ) STORED
);
CREATE INDEX services_recherche_idx ON services USING gin (recherche);

-- ---------- Opportunités : annonces datées ----------
CREATE TABLE opportunities (
  id             serial PRIMARY KEY,
  type           text NOT NULL CHECK (type IN ('stage', 'emploi', 'appel', 'evenement')),
  titre          text NOT NULL,
  public         text NOT NULL,     -- jeunes, artisans, associations, tous
  quartier_id    integer REFERENCES quartiers(id),
  lieu           text,
  description    text NOT NULL,
  organisation   text NOT NULL,
  conditions     text,
  contact        text NOT NULL,
  lien           text,
  date_limite    date,             -- stages, emplois, appels
  date_evenement date,             -- événements
  verifie_le     date NOT NULL,
  publiee        boolean NOT NULL DEFAULT true,
  created_at     timestamptz NOT NULL DEFAULT now()
);

-- ---------- Relais de quartier ----------
CREATE TABLE relais (
  id           serial PRIMARY KEY,
  nom          text NOT NULL,
  quartier_id  integer REFERENCES quartiers(id),
  adresse      text NOT NULL,
  horaires     text NOT NULL,
  contact      text,
  services     text NOT NULL
);

-- ---------- Signalements (erreurs, abus) ----------
CREATE TABLE reports (
  id           serial PRIMARY KEY,
  cible_type   text NOT NULL CHECK (cible_type IN ('idea', 'reflection', 'comment', 'service', 'opportunity', 'formation')),
  cible_id     integer NOT NULL,
  motif        text NOT NULL,
  details      text,
  contact      text,
  statut       text NOT NULL DEFAULT 'ouvert' CHECK (statut IN ('ouvert', 'traite', 'rejete')),
  reponse      text,
  traite_par   integer REFERENCES users(id) ON DELETE SET NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  traite_le    timestamptz
);
