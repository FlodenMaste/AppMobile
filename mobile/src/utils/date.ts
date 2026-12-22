/** Formatage des dates sans dépendre d'Intl (absent de certains Hermes). */

const JOURS = [
  'dimanche',
  'lundi',
  'mardi',
  'mercredi',
  'jeudi',
  'vendredi',
  'samedi',
];

const MOIS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];

/** "AAAA-MM-JJ" -> "lundi 30 novembre 2026" */
export function formatDateLong(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) {
    return iso;
  }
  const date = new Date(Date.UTC(y, m - 1, d));
  return `${JOURS[date.getUTCDay()]} ${d} ${MOIS[m - 1]} ${y}`;
}

/** "AAAA-MM-JJ" -> "30 nov. 2026" */
export function formatDateShort(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) {
    return iso;
  }
  const court = MOIS[m - 1].slice(0, 4).replace('.', '');
  return `${d} ${court}. ${y}`;
}

/** Date du jour au format AAAA-MM-JJ (heure locale du téléphone). */
export function todayISO(offsetDays = 0): string {
  const now = new Date();
  now.setDate(now.getDate() + offsetDays);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Date du jour au format AAAA-MM-JJ. */
export const TODAY_ISO = todayISO();
