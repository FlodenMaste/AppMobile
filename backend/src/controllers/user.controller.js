const User = require("../models/user.model");
const wrap = require("../utils/wrap");

exports.me = wrap(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(401).json({ message: "Utilisateur introuvable" });
  res.json(user);
});

exports.updateMe = wrap(async (req, res) => {
  const { nom, telephone } = req.body || {};
  if (nom !== undefined && !String(nom).trim()) return res.status(400).json({ message: "Le nom ne peut pas être vide" });
  const user = await User.update(req.user.id, {
    nom: nom !== undefined ? String(nom).trim() : null,
    telephone: telephone !== undefined ? String(telephone).trim() : null,
  });
  res.json(user);
});

exports.uploadPhoto = wrap(async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "Aucune image reçue (champ « photo »)" });
  const user = await User.setPhoto(req.user.id, `/uploads/${req.file.filename}`);
  res.json(user);
});
