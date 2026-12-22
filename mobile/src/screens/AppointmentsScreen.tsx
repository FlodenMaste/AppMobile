import React, {useCallback, useState} from 'react';
import {Pressable, RefreshControl, ScrollView, StyleSheet, Text, View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import type {CompositeScreenProps} from '@react-navigation/native';
import type {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {getAppointments, type Filtre} from '../services/api';
import {Button, EmptyState, Loader, Ticket} from '../components/ui';
import {COLORS, SPACING} from '../theme';
import type {Appointment} from '../types';
import type {RootStackParamList, TabParamList} from '../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Appointments'>,
  NativeStackScreenProps<RootStackParamList>
>;

const ONGLETS: {cle: Filtre; label: string}[] = [
  {cle: 'upcoming', label: 'À venir'},
  {cle: 'history', label: 'Historique'},
  {cle: 'all', label: 'Tout'},
];

export default function AppointmentsScreen({navigation}: Props) {
  const insets = useSafeAreaInsets();
  const [filtre, setFiltre] = useState<Filtre>('upcoming');
  const [items, setItems] = useState<Appointment[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (f: Filtre) => {
    try {
      setItems(await getAppointments(f));
    } catch {
      setItems([]);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load(filtre);
    }, [filtre, load]),
  );

  const changeFiltre = (f: Filtre) => {
    setFiltre(f);
    setItems(null);
    load(f);
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.head, {paddingTop: insets.top + SPACING.md}]}>
        <Text style={styles.title}>Mes rendez-vous</Text>
        <View style={styles.chips}>
          {ONGLETS.map(o => {
            const actif = o.cle === filtre;
            return (
              <Pressable
                key={o.cle}
                onPress={() => changeFiltre(o.cle)}
                style={[styles.chip, actif && styles.chipOn]}>
                <Text style={[styles.chipText, actif && styles.chipTextOn]}>{o.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {!items ? (
        <Loader label="Chargement de vos rendez-vous…" />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              tintColor={COLORS.primary}
              onRefresh={() => {
                setRefreshing(true);
                load(filtre);
              }}
            />
          }>
          {items.length === 0 ? (
            <EmptyState
              title="Aucun rendez-vous"
              message={
                filtre === 'upcoming'
                  ? 'Choisissez un service et un créneau.'
                  : 'Vos rendez-vous passés ou annulés apparaîtront ici.'
              }
            />
          ) : (
            items.map(a => (
              <Ticket
                key={a.id}
                rdv={a}
                onPress={() => navigation.navigate('AppointmentDetail', {id: a.id})}
              />
            ))
          )}
        </ScrollView>
      )}

      <View style={styles.footer}>
        <Button
          title="Prendre rendez-vous"
          icon="plus"
          onPress={() => navigation.navigate('NewAppointment')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: COLORS.background},
  head: {paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm},
  title: {fontSize: 26, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md},
  chips: {flexDirection: 'row', gap: 8},
  chip: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 14,
    backgroundColor: COLORS.card,
  },
  chipOn: {backgroundColor: COLORS.primary, borderColor: COLORS.primary},
  chipText: {fontSize: 13, color: COLORS.text},
  chipTextOn: {color: COLORS.onPrimary, fontWeight: '700'},
  content: {padding: SPACING.md, paddingBottom: SPACING.lg},
  footer: {
    padding: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
});
