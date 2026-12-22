import axios, {AxiosError} from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {getBaseUrl} from '../config/api';
import {ApiError} from '../types';

export const TOKEN_KEY = 'rdv_token';

const http = axios.create({
  baseURL: getBaseUrl(),
  timeout: 10000,
  headers: {'Content-Type': 'application/json'},
});

/** Mémorise le token au démarrage (restauration de session, Phase 5). */
export async function initHttp(): Promise<void> {
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  if (token) {
    http.defaults.headers.common.Authorization = `Bearer ${token}`;
  }
  http.defaults.baseURL = getBaseUrl();
}

export function setToken(token: string | null): void {
  if (token) {
    http.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete http.defaults.headers.common.Authorization;
  }
}

/** Convertit toute erreur axios en ApiError avec un message lisible. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }
  const ax = error as AxiosError<{message?: string}>;
  const status = ax.response?.status ?? 0;
  const message =
    ax.response?.data?.message ??
    (status === 0
      ? 'Serveur injoignable. Vérifiez que le backend est lancé.'
      : 'Une erreur est survenue');
  return new ApiError(message, status);
}

export default http;
