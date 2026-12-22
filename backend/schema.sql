-- Schéma de la base rdv_db (valeurs de statut sans accents : prevu, annule, termine)

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  nom           VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  mot_de_passe  VARCHAR(255) NOT NULL,
  telephone     VARCHAR(30),
  photo_url     VARCHAR(255),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS services (
  id             SERIAL PRIMARY KEY,
  nom            VARCHAR(100) NOT NULL,
  duree_minutes  INTEGER NOT NULL CHECK (duree_minutes > 0),
  prix           INTEGER NOT NULL CHECK (prix >= 0),
  description    TEXT
);

CREATE TABLE IF NOT EXISTS appointments (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  service_id  INTEGER NOT NULL REFERENCES services(id),
  date_rdv    DATE NOT NULL,
  heure_rdv   TIME NOT NULL,
  statut      VARCHAR(10) NOT NULL DEFAULT 'prevu' CHECK (statut IN ('prevu','annule','termine')),
  notes       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Un seul rendez-vous actif par créneau : empêche les doublons même en cas de requêtes simultanées
CREATE UNIQUE INDEX IF NOT EXISTS uniq_creneau_actif
  ON appointments (date_rdv, heure_rdv) WHERE statut = 'prevu';

CREATE INDEX IF NOT EXISTS idx_appointments_user ON appointments (user_id, date_rdv);

-- Services du salon (insérés une seule fois)
INSERT INTO services (nom, duree_minutes, prix, description)
SELECT * FROM (VALUES
  ('Coupe et brushing', 45, 6000,  'Coupe, shampoing et mise en forme'),
  ('Coloration',        90, 15000, 'Coloration complète avec soin'),
  ('Tresses',           120, 12000, 'Tresses et coiffures protectrices'),
  ('Soin du visage',    60, 10000, 'Nettoyage et soin hydratant'),
  ('Manucure',          30, 5000,  'Soin des mains et pose de vernis')
) AS v(nom, duree_minutes, prix, description)
WHERE NOT EXISTS (SELECT 1 FROM services);
