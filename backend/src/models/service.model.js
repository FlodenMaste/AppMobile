const db = require("../config/db");

exports.all = async () =>
  (await db.query("SELECT id, nom, duree_minutes, prix, description FROM services ORDER BY id")).rows;

exports.findById = async (id) =>
  (await db.query("SELECT id, nom, duree_minutes, prix FROM services WHERE id = $1", [id])).rows[0];
