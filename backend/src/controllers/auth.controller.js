const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const wrap = require("../utils/wrap");

const sign = (user) =>
  jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES || "7d" });

exports.register = wrap(async (req, res) => {
  const { nom, email, mot_de_passe, telephone } = req.body || {};
  if (!nom || !nom.trim()) return res.status(400).json({ message: "Le nom est obligatoire" });
  if (!/^\S+@\S+\.\S+$/.test(email || "")) return res.status(400).json({ message: "Adresse e-mail invalide" });
  if (!mot_de_passe || mot_de_passe.length < 6)
    return res.status(400).json({ message: "Le mot de passe doit contenir au moins 6 caractères" });

  const mail = email.trim().toLowerCase();
  if (await User.findByEmail(mail)) return res.status(409).json({ message: "Cette adresse e-mail est déjà utilisée" });

  const hash = await bcrypt.hash(mot_de_passe, 10);
  const user = await User.create({ nom: nom.trim(), email: mail, hash, telephone });
  res.status(201).json({ token: sign(user), user });
});

exports.login = wrap(async (req, res) => {
  const { email, mot_de_passe } = req.body || {};
  const found = await User.findByEmail((email || "").trim().toLowerCase());
  // Même message dans les deux cas : ne révèle pas si l'e-mail existe
  if (!found || !(await bcrypt.compare(mot_de_passe || "", found.mot_de_passe))) {
    return res.status(401).json({ message: "E-mail ou mot de passe incorrect" });
  }
  const { mot_de_passe: _hidden, ...user } = found;
  res.json({ token: sign(user), user });
});
