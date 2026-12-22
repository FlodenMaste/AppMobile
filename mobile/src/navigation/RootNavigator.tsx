import React from 'react';
import {NavigationContainer, DefaultTheme} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {useAuth} from '../context/AuthContext';
import {Loader} from '../components/ui';
import Icon, {IconName} from '../components/Icon';
import {COLORS} from '../theme';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import AppointmentsScreen from '../screens/AppointmentsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import NewAppointmentScreen from '../screens/NewAppointmentScreen';
import AppointmentDetailScreen from '../screens/AppointmentDetailScreen';
import type {RootStackParamList, TabParamList} from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: COLORS.background,
    primary: COLORS.primary,
    card: COLORS.card,
    text: COLORS.text,
    border: COLORS.border,
  },
};

const ICONES: Record<keyof TabParamList, IconName> = {
  Home: 'home',
  Appointments: 'calendar',
  Profile: 'user',
};

/** Défini hors composant : évite de recréer les options à chaque rendu. */
function tabScreenOptions({route}: {route: {name: keyof TabParamList}}) {
  return {
    headerShown: false,
    tabBarActiveTintColor: COLORS.primary,
    tabBarInactiveTintColor: COLORS.textMuted,
    tabBarLabelStyle: {fontSize: 11, fontWeight: '600' as const},
    tabBarStyle: {backgroundColor: COLORS.card, borderTopColor: COLORS.border},
    tabBarIcon: ({color}: {color: string}) => (
      <Icon name={ICONES[route.name]} color={color} size={22} />
    ),
  };
}

function Tabs() {
  return (
    <Tab.Navigator screenOptions={tabScreenOptions}>
      <Tab.Screen name="Home" component={HomeScreen} options={{title: 'Accueil'}} />
      <Tab.Screen
        name="Appointments"
        component={AppointmentsScreen}
        options={{title: 'Rendez-vous'}}
      />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{title: 'Profil'}} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const {loading, token} = useAuth();

  if (loading) {
    return <Loader label="Démarrage…" />;
  }

  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {backgroundColor: COLORS.background},
          headerShadowVisible: false,
          headerTintColor: COLORS.text,
          headerTitleStyle: {fontWeight: '700'},
          contentStyle: {backgroundColor: COLORS.background},
        }}>
        {token ? (
          <>
            <Stack.Screen name="Tabs" component={Tabs} options={{headerShown: false}} />
            <Stack.Screen
              name="NewAppointment"
              component={NewAppointmentScreen}
              options={{title: 'Nouveau rendez-vous'}}
            />
            <Stack.Screen
              name="AppointmentDetail"
              component={AppointmentDetailScreen}
              options={{title: 'Rendez-vous'}}
            />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{headerShown: false}} />
            <Stack.Screen name="Register" component={RegisterScreen} options={{headerShown: false}} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
