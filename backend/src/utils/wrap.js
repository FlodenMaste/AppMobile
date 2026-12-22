// Transmet les erreurs des fonctions async au middleware d'erreur
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
