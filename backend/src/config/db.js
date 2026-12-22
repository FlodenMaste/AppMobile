require("dotenv").config();
const { Pool, types } = require("pg");

// DATE (oid 1082) renvoyé tel quel ("2026-12-01") au lieu d'un objet Date : évite les décalages de fuseau
types.setTypeParser(1082, (v) => v);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
});

module.exports = pool;
