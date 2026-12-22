const db = require("../config/db");

// Heure actuelle à Dakar (sans fuseau), comparable à date_rdv + heure_rdv
const NOW = "(now() AT TIME ZONE 'Africa/Dakar')";
const PAST = `(a.date_rdv + a.heure_rdv) <= ${NOW}`;

// Un rendez-vous "prevu" dont l'heure est passée est présenté comme "termine"
const SELECT = `
  SELECT a.id, a.service_id, s.nom AS service_nom, s.duree_minutes, s.prix,
         to_char(a.date_rdv, 'YYYY-MM-DD') AS date_rdv,
         to_char(a.heure_rdv, 'HH24:MI') AS heure_rdv,
         CASE WHEN a.statut = 'prevu' AND ${PAST} THEN 'termine' ELSE a.statut END AS statut,
         a.notes, a.created_at
  FROM appointments a JOIN services s ON s.id = a.service_id`;

exports.listByUser = async (userId, filter) => {
  let where = "WHERE a.user_id = $1";
  let order = "ORDER BY a.date_rdv DESC, a.heure_rdv DESC";
  if (filter === "upcoming") {
    where += ` AND a.statut = 'prevu' AND NOT (${PAST})`;
    order = "ORDER BY a.date_rdv ASC, a.heure_rdv ASC";
  } else if (filter === "history") {
    where += ` AND NOT (a.statut = 'prevu' AND NOT (${PAST}))`;
  }
  return (await db.query(`${SELECT} ${where} ${order}`, [userId])).rows;
};

exports.findOwn = async (id, userId) =>
  (await db.query(`${SELECT} WHERE a.id = $1 AND a.user_id = $2`, [id, userId])).rows[0];

exports.create = async ({ userId, serviceId, date, heure, notes }) => {
  const r = await db.query(
    `INSERT INTO appointments (user_id, service_id, date_rdv, heure_rdv, notes)
     VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [userId, serviceId, date, heure, notes || null]
  );
  return exports.findOwn(r.rows[0].id, userId);
};

exports.update = async (id, userId, { serviceId, date, heure, notes }) => {
  await db.query(
    `UPDATE appointments SET service_id = $3, date_rdv = $4, heure_rdv = $5, notes = $6
     WHERE id = $1 AND user_id = $2 AND statut = 'prevu'`,
    [id, userId, serviceId, date, heure, notes]
  );
  return exports.findOwn(id, userId);
};

exports.cancel = async (id, userId) => {
  await db.query(
    "UPDATE appointments SET statut = 'annule' WHERE id = $1 AND user_id = $2 AND statut = 'prevu'",
    [id, userId]
  );
  return exports.findOwn(id, userId);
};

// Heures déjà réservées pour une date (tous utilisateurs confondus)
exports.takenSlots = async (date) =>
  (await db.query(
    "SELECT to_char(heure_rdv, 'HH24:MI') AS heure FROM appointments WHERE date_rdv = $1 AND statut = 'prevu'",
    [date]
  )).rows.map((r) => r.heure);
