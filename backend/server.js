require("dotenv").config();
const app = require("./src/app");

const PORT = process.env.PORT || 3000;
if (!process.env.JWT_SECRET || !process.env.DATABASE_URL) {
  console.error("Fichier .env incomplet : DATABASE_URL et JWT_SECRET sont obligatoires.");
  process.exit(1);
}
// 0.0.0.0 : permet au téléphone et à l'émulateur de joindre le serveur
app.listen(PORT, "0.0.0.0", () => console.log(`API démarrée sur http://localhost:${PORT}`));
