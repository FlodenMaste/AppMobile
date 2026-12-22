/** Types partagés par toute l'application (miroir du backend). */

export type Role = 'user' | 'admin';

export interface User {
  id: number;
  nom: string;
  email: string;
  telephone: string | null;
  photo_url: string | null;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Service {
  id: number;
  nom: string;
  duree_minutes: number;
  prix: number;
  description: string | null;
}

export type StatutRdv = 'prevu' | 'annule' | 'termine';

export interface Appointment {
  id: number;
  service_id: number;
  service_nom: string;
  duree_minutes: number;
  prix: number;
  date_rdv: string; // AAAA-MM-JJ
  heure_rdv: string; // HH:MM
  statut: StatutRdv;
  notes: string | null;
  created_at: string;
}

export interface Creneau {
  heure: string;
  disponible: boolean;
}

export interface SlotsResponse {
  date: string;
  slots: Creneau[];
}

/** Erreur normalisée renvoyée par l'API : { message: string } */
export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}
