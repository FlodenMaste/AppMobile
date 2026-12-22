const jwt = require("jsonwebtoken");

// Vérifie le header "Authorization: Bearer <token>" et place l'id de l'utilisateur dans req.user
module.exports = (req, res, next) => {
  const [type, token] = (req.headers.authorization || "").split(" ");
  if (type !== "Bearer" || !token) {
    return res.status(401).json({ message: "Token manquant" });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id };
    next();
  } catch (e) {
    res.status(401).json({ message: "Token invalide ou expiré" });
  }
};
