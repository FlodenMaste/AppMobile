import {todayISO} from './date';

/** true si le créneau (date + heure) est déjà passé sur le téléphone. */
export function isPastSlot(date: string, heure: string): boolean {
  const today = todayISO(0);
  if (date !== today) {
    return date < today;
  }
  const n = new Date();
  const pad = (x: number) => String(x).padStart(2, '0');
  return heure <= `${pad(n.getHours())}:${pad(n.getMinutes())}`;
}
