import {Platform} from 'react-native';

/**
 * Adresse du backend.
 *
 * Plusieurs candidats sont testés au démarrage : le premier qui répond à
 * /api/health est retenu. Ainsi l'application fonctionne aussi bien sur :
 *  - un émulateur Android (10.0.2.2 = la machine hôte)
 *  - un téléphone physique (IP LAN du PC)
 *  - le simulateur iOS (localhost)
 */
export const PORT = 3000;

/** IP LAN du PC de développement — à mettre à jour si elle change */
export const LAN_HOST = '172.30.0.2';

const CANDIDATES: string[] =
  Platform.OS === 'ios'
    ? [`http://localhost:${PORT}`, `http://${LAN_HOST}:${PORT}`]
    : [`http://${LAN_HOST}:${PORT}`, `http://10.0.2.2:${PORT}`];

let activeBase = CANDIDATES[0];

export const getBaseUrl = (): string => activeBase;

/** Teste chaque candidat et garde celui qui répond. */
export async function detectBackend(): Promise<string> {
  for (const candidate of CANDIDATES) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 1500);
      const res = await fetch(`${candidate}/api/health`, {
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        activeBase = candidate;
        return candidate;
      }
    } catch {
      // candidat suivant
    }
  }
  activeBase = CANDIDATES[0];
  return activeBase;
}
