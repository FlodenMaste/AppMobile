// Créneaux proposés : 09:00 à 16:30, toutes les 30 minutes
const SLOTS = [];
for (let h = 9; h < 17; h++) {
  const hh = String(h).padStart(2, "0");
  SLOTS.push(`${hh}:00`, `${hh}:30`);
}

// Retourne un message d'erreur, ou null si la date et l'heure sont valides et dans le futur
function checkSlot(date, heure) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) return "Date invalide (format AAAA-MM-JJ)";
  const d = new Date(date + "T00:00:00Z");
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== date) return "Date inexistante";
  if (!SLOTS.includes(heure)) return "Heure invalide : créneaux de 09:00 à 16:30, toutes les 30 minutes";
  // Heure actuelle à Dakar, format "AAAA-MM-JJ HH:MM:SS" (comparable comme du texte)
  const now = new Date().toLocaleString("sv-SE", { timeZone: "Africa/Dakar" });
  if (`${date} ${heure}:00` <= now) return "Le rendez-vous doit être dans le futur";
  return null;
}

module.exports = { SLOTS, checkSlot };
