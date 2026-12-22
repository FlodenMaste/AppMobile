/** Listes de paramètres de navigation (partagés écrans ↔ routeurs). */

import type {NavigatorScreenParams} from '@react-navigation/native';

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  NewAppointment: {date?: string} | undefined;
  AppointmentDetail: {id: number};
};

export type TabParamList = {
  Home: undefined;
  Appointments: undefined;
  Profile: undefined;
};
