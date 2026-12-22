/** 6000 -> "6 000" (sans Intl, indisponible sur certains Hermes). */
export function formatFCFA(montant: number): string {
  return String(Math.round(montant)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}
