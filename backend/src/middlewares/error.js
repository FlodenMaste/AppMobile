module.exports = (err, req, res, next) => {
  if (err.code === "LIMIT_FILE_SIZE") return res.status(400).json({ message: "Image trop lourde (2 Mo maximum)" });
  if (err.name === "MulterError" || err.message === "Le fichier doit être une image") {
    return res.status(400).json({ message: err.message });
  }
  console.error(err);
  res.status(500).json({ message: "Erreur serveur" });
};
