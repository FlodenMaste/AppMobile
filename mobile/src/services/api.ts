import http, {toApiError} from './http';
import type {
  Appointment,
  AuthResponse,
  Creneau,
  Service,
  SlotsResponse,
  User,
} from '../types';

/* ------------------------------ Auth ------------------------------ */

export async function register(payload: {
  nom: string;
  email: string;
  mot_de_passe: string;
  telephone?: string;
}): Promise<AuthResponse> {
  try {
    const {data} = await http.post<AuthResponse>('/api/auth/register', payload);
    return data;
  } catch (e) {
    throw toApiError(e);
  }
}

export async function login(
  email: string,
  mot_de_passe: string,
): Promise<AuthResponse> {
  try {
    const {data} = await http.post<AuthResponse>('/api/auth/login', {
      email,
      mot_de_passe,
    });
    return data;
  } catch (e) {
    throw toApiError(e);
  }
}

/* ------------------------------ Profil ------------------------------ */

export async function getMe(): Promise<User> {
  try {
    const {data} = await http.get<User>('/api/users/me');
    return data;
  } catch (e) {
    throw toApiError(e);
  }
}

export async function updateMe(payload: {
  nom?: string;
  telephone?: string;
}): Promise<User> {
  try {
    const {data} = await http.put<User>('/api/users/me', payload);
    return data;
  } catch (e) {
    throw toApiError(e);
  }
}

export async function uploadPhoto(uri: string): Promise<User> {
  try {
    const form = new FormData();
    const name = uri.split('/').pop() ?? 'photo.jpg';
    const match = /\.(\w+)$/.exec(name);
    form.append('photo', {
      uri,
      name,
      type: `image/${match ? match[1] : 'jpeg'}`,
    } as unknown as Blob);

    const {data} = await http.post<User>('/api/users/me/photo', form, {
      headers: {'Content-Type': 'multipart/form-data'},
      timeout: 30000,
    });
    return data;
  } catch (e) {
    throw toApiError(e);
  }
}

/* ---------------------------- Services ---------------------------- */

export async function getServices(): Promise<Service[]> {
  try {
    const {data} = await http.get<Service[]>('/api/services');
    return data;
  } catch (e) {
    throw toApiError(e);
  }
}

/* --------------------------- Rendez-vous --------------------------- */

export type Filtre = 'upcoming' | 'history' | 'all';

export async function getAppointments(
  filter: Filtre = 'all',
): Promise<Appointment[]> {
  try {
    const {data} = await http.get<Appointment[]>('/api/appointments', {
      params: {filter},
    });
    return data;
  } catch (e) {
    throw toApiError(e);
  }
}

export async function getSlots(date: string): Promise<SlotsResponse> {
  try {
    const {data} = await http.get<SlotsResponse>('/api/appointments/slots', {
      params: {date},
    });
    return data;
  } catch (e) {
    throw toApiError(e);
  }
}

export async function createAppointment(payload: {
  service_id: number;
  date_rdv: string;
  heure_rdv: string;
  notes?: string;
}): Promise<Appointment> {
  try {
    const {data} = await http.post<Appointment>(
      '/api/appointments',
      payload,
    );
    return data;
  } catch (e) {
    throw toApiError(e);
  }
}

export async function updateAppointment(
  id: number,
  payload: Partial<{
    service_id: number;
    date_rdv: string;
    heure_rdv: string;
    notes: string;
  }>,
): Promise<Appointment> {
  try {
    const {data} = await http.put<Appointment>(
      `/api/appointments/${id}`,
      payload,
    );
    return data;
  } catch (e) {
    throw toApiError(e);
  }
}

/** Le DELETE du backend n'efface pas : il passe le RDV en statut "annule". */
export async function cancelAppointment(id: number): Promise<Appointment> {
  try {
    const {data} = await http.delete<Appointment>(`/api/appointments/${id}`);
    return data;
  } catch (e) {
    throw toApiError(e);
  }
}

export type {Creneau};
