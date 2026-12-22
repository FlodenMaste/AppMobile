const db = require("../config/db");
const COLS = "id, nom, email, telephone, photo_url, created_at";

exports.create = async ({ nom, email, hash, telephone }) =>
  (await db.query(
    `INSERT INTO users (nom, email, mot_de_passe, telephone) VALUES ($1, $2, $3, $4) RETURNING ${COLS}`,
    [nom, email, hash, telephone || null]
  )).rows[0];

// Renvoie aussi mot_de_passe (hashé) : réservé à la connexion
exports.findByEmail = async (email) =>
  (await db.query("SELECT * FROM users WHERE email = $1", [email])).rows[0];

exports.findById = async (id) =>
  (await db.query(`SELECT ${COLS} FROM users WHERE id = $1`, [id])).rows[0];

exports.update = async (id, { nom, telephone }) =>
  (await db.query(
    `UPDATE users SET nom = COALESCE($2, nom), telephone = COALESCE($3, telephone)
     WHERE id = $1 RETURNING ${COLS}`,
    [id, nom, telephone]
  )).rows[0];

exports.setPhoto = async (id, url) =>
  (await db.query(`UPDATE users SET photo_url = $2 WHERE id = $1 RETURNING ${COLS}`, [id, url])).rows[0];
