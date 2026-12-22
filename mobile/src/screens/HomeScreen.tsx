import React, {useCallback, useState} from 'react';
import {RefreshControl, ScrollView, StyleSheet, Text, View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import type {CompositeScreenProps} from '@react-navigation/native';
import type {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useAuth} from '../context/AuthContext';
import {Avatar, Button, Loader} from '../components/ui';
import {getAppointments, getServices} from '../services/api';
import {formatDateLong} from '../utils/date';
import {formatFCFA} from '../utils/format';
import {COLORS, RADIUS, SPACING} from '../theme';
import type {Appointment, Service} from '../types';
import type {RootStackParamList, TabParamList} from '../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

function daysUntil(date: string): number {
  const [y, m, d] = date.split('-').map(Number);
  const target = Date.UTC(y, m - 1, d);
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / 86400000);
}

function quand(date: string): string {
  const n = daysUntil(date);
  if (n <= 0) {
    return 'Aujourd’hui';
  }
  return n === 1 ? 'Demain' : `Dans ${n} jours`;
}

export default function HomeScreen({navigation}: Props) {
  const {user} = useAuth();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [next, setNext] = useState<Appointment | null>(null);
  const [count, setCount] = useState(0);
  const [services, setServices] = useState<Service[]>([]);

  const load = useCallback(async () => {
    try {
      const [list, svc] = await Promise.all([getAppointments('upcoming'), getServices()]);
      // l'API trie les rendez-vous à venir du plus proche au plus lointain
      setNext(list.length ? list[0] : null);
      setCount(list.length);
      setServices(svc);
    } catch {
      setNext(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (loading) {
    return <Loader label="Chargement…" />;
  }

  const prenom = user?.nom?.split(' ')[0] ?? '';

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, {paddingTop: insets.top + SPACING.md}]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          tintColor={COLORS.primary}
          onRefresh={() => {
            setRefreshing(true);
            load();
          }}
        />
      }>
      <View style={styles.top}>
        <View>
          <Text style={styles.hello}>Bonjour</Text>
          <Text style={styles.name}>{prenom || 'à vous'}</Text>
        </View>
        <Avatar user={user} onPress={() => navigation.navigate('Profile')} />
      </View>

      <View style={styles.next}>
        {next ? (
          <>
            <Text style={styles.nextLabel}>Prochain rendez-vous</Text>
            <Text style={styles.nextTitle}>{next.service_nom}</Text>
            <Text style={styles.nextWhen}>
              {formatDateLong(next.date_rdv)} à {next.heure_rdv}
            </Text>
            <Text style={styles.nextMeta}>
              {quand(next.date_rdv)} · {count} à venir
            </Text>
          </>
        ) : (
          <>
            <Text style={styles.nextTitle}>Aucun rendez-vous prévu</Text>
            <Text style={styles.nextMeta}>Réservez un créneau en trois étapes.</Text>
          </>
        )}
      </View>

      <Button
        title="Prendre rendez-vous"
        icon="plus"
        onPress={() => navigation.navigate('NewAppointment')}
        style={styles.cta}
      />

      <Text style={styles.h2}>Nos services</Text>
      {services.map(s => (
        <View key={s.id} style={styles.service}>
          <View style={styles.serviceInfo}>
            <Text style={styles.serviceName}>{s.nom}</Text>
            <Text style={styles.serviceSub}>{s.duree_minutes} min</Text>
          </View>
          <Text style={styles.price}>{formatFCFA(s.prix)} FCFA</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: COLORS.background},
  content: {paddingHorizontal: SPACING.md, paddingBottom: SPACING.xl},
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  hello: {fontSize: 13, color: COLORS.textMuted},
  name: {fontSize: 26, fontWeight: '700', color: COLORS.text},
  next: {backgroundColor: COLORS.primary, borderRadius: 20, padding: 18},
  nextLabel: {color: COLORS.onPrimary, opacity: 0.8, fontSize: 13},
  nextTitle: {color: COLORS.onPrimary, fontSize: 22, fontWeight: '700', marginTop: 4},
  nextWhen: {color: COLORS.onPrimary, fontSize: 15, marginTop: 2},
  nextMeta: {color: COLORS.onPrimary, opacity: 0.8, fontSize: 13, marginTop: 8},
  cta: {marginTop: SPACING.md},
  h2: {fontSize: 16, fontWeight: '700', color: COLORS.text, marginTop: SPACING.lg, marginBottom: 10},
  service: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  serviceInfo: {flex: 1},
  serviceName: {fontSize: 15, fontWeight: '600', color: COLORS.text},
  serviceSub: {fontSize: 13, color: COLORS.textMuted, marginTop: 1},
  price: {fontSize: 14, fontWeight: '700', color: COLORS.text},
});
