// Exécute schema.sql : npm run db:init
const fs = require("fs");
const path = require("path");
const pool = require("./db");

(async () => {
  try {
    const sql = fs.readFileSync(path.join(__dirname, "..", "..", "schema.sql"), "utf8");
    await pool.query(sql);
    console.log("Base initialisée : tables et services créés.");
  } catch (e) {
    console.error("Erreur d'initialisation :", e.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
