-- ---------- Services : annuaire vérifié des artisans, commerçants et prestataires ----------
CREATE SEQUENCE annuaire_ref_seq;
CREATE TABLE annuaire (
  id                serial PRIMARY KEY,
  reference         text NOT NULL UNIQUE DEFAULT 'PRO-' || lpad(nextval('annuaire_ref_seq')::text, 3, '0'),
  nom               text NOT NULL,                 -- nom de l'activité ou de l'enseigne
  responsable       text NOT NULL,                 -- personne à contacter
  metier            text NOT NULL,                 -- ex. menuisier, couturière, vendeuse de céréales locales
  categorie         text NOT NULL,
  quartier_id       int REFERENCES quartiers(id),
  adresse           text,
  description       text NOT NULL,
  telephone         text NOT NULL,
  whatsapp          boolean NOT NULL DEFAULT false,
  horaires          text,
  -- Modération : une fiche n'est visible qu'une fois publiée.
  moderation        text NOT NULL DEFAULT 'en_attente' CHECK (moderation IN ('en_attente', 'publiee', 'masquee')),
  moderation_motif  text,
  -- Badge « Vérifié » attribué par un référent après contrôle (visite, appel, pièce).
  verifie           boolean NOT NULL DEFAULT false,
  verifie_le        date,
  verifie_par       int REFERENCES users(id),
  verification_note text,
  consentement      boolean NOT NULL CHECK (consentement),
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  recherche         tsvector GENERATED ALWAYS AS (
                      to_tsvector('french', nom || ' ' || metier || ' ' || categorie || ' ' || description || ' ' || coalesce(adresse, ''))
                    ) STORED
);
CREATE INDEX annuaire_recherche_idx ON annuaire USING gin (recherche);
CREATE INDEX annuaire_public_idx ON annuaire (moderation, categorie, quartier_id);

CREATE TABLE annuaire_photos (
  id           serial PRIMARY KEY,
  annuaire_id  int NOT NULL REFERENCES annuaire(id) ON DELETE CASCADE,
  type_mime    text NOT NULL CHECK (type_mime IN ('image/jpeg', 'image/png', 'image/webp')),
  contenu      bytea NOT NULL,
  ordre        int NOT NULL DEFAULT 0,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX annuaire_photos_fiche_idx ON annuaire_photos (annuaire_id, ordre);

-- Les fiches de l'annuaire peuvent être signalées.
ALTER TABLE reports DROP CONSTRAINT reports_cible_type_check;
ALTER TABLE reports ADD CONSTRAINT reports_cible_type_check
  CHECK (cible_type IN ('idea', 'reflection', 'comment', 'service', 'opportunity', 'formation', 'pro'));
