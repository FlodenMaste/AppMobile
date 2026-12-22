import React, {useEffect, useState} from 'react';
import {Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {createAppointment, getServices, getSlots} from '../services/api';
import {Button, Loader} from '../components/ui';
import Calendar from '../components/Calendar';
import SlotGrid from '../components/SlotGrid';
import {formatDateLong, todayISO} from '../utils/date';
import {formatFCFA} from '../utils/format';
import {COLORS, RADIUS, SPACING} from '../theme';
import type {Appointment, Service, SlotsResponse} from '../types';
import {ApiError} from '../types';
import type {RootStackParamList} from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'NewAppointment'>;

const NB_JOURS_MAX = 90;

export default function NewAppointmentScreen({navigation, route}: Props) {
  const [services, setServices] = useState<Service[] | null>(null);
  const [serviceId, setServiceId] = useState<number | null>(null);
  const [date, setDate] = useState<string>(route.params?.date ?? todayISO(1));
  const [slots, setSlots] = useState<SlotsResponse | null>(null);
  const [heure, setHeure] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const list = await getServices();
        if (alive) {
          setServices(list);
        }
      } catch (e) {
        if (alive) {
          setErreur(e instanceof Error ? e.message : 'Services indisponibles');
          setServices([]);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Créneaux de la date sélectionnée
  useEffect(() => {
    let alive = true;
    setSlots(null);
    setHeure(null);
    (async () => {
      try {
        const res = await getSlots(date);
        if (alive) {
          setSlots(res);
        }
      } catch (e) {
        if (alive) {
          setErreur(e instanceof Error ? e.message : 'Créneaux indisponibles');
          setSlots({date, slots: []});
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [date]);

  const onConfirm = async () => {
    if (!serviceId) {
      setErreur('Choisissez un service.');
      return;
    }
    if (!heure) {
      setErreur('Choisissez une heure.');
      return;
    }
    setEnvoi(true);
    setErreur(null);
    try {
      const rdv: Appointment = await createAppointment({
        service_id: serviceId,
        date_rdv: date,
        heure_rdv: heure,
        notes: notes.trim() || undefined,
      });
      Alert.alert(
        'Rendez-vous enregistré',
        `${rdv.service_nom}\n${formatDateLong(rdv.date_rdv)} à ${rdv.heure_rdv}`,
        [{text: 'OK', onPress: () => navigation.navigate('Tabs', {screen: 'Appointments'})}],
      );
    } catch (e) {
      setErreur(
        e instanceof ApiError || e instanceof Error ? e.message : 'Réservation impossible',
      );
      // créneau pris entre-temps : on recharge la grille
      if (e instanceof ApiError && e.status === 409) {
        setSlots(null);
        try {
          setSlots(await getSlots(date));
          setHeure(null);
        } catch {
          /* ignoré */
        }
      }
    } finally {
      setEnvoi(false);
    }
  };

  if (!services) {
    return <Loader label="Chargement des services…" />;
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">
      <Text style={styles.h2}>Service</Text>
      {services.length === 0 ? (
        <Text style={styles.muted}>Aucun service disponible.</Text>
      ) : (
        services.map(s => {
          const actif = s.id === serviceId;
          return (
            <Pressable
              key={s.id}
              onPress={() => setServiceId(s.id)}
              accessibilityState={{selected: actif}}
              style={[styles.service, actif && styles.serviceOn]}>
              <View style={styles.serviceInfo}>
                <Text style={styles.serviceName}>{s.nom}</Text>
                <Text style={styles.serviceSub}>{s.duree_minutes} min</Text>
              </View>
              <Text style={styles.price}>{formatFCFA(s.prix)} FCFA</Text>
            </Pressable>
          );
        })
      )}

      <Text style={styles.h2}>Date</Text>
      <Calendar
        value={date}
        onChange={setDate}
        minDate={todayISO(0)}
        maxDate={todayISO(NB_JOURS_MAX)}
      />
      <Text style={styles.dateLong}>{formatDateLong(date)}</Text>

      <Text style={styles.h2}>Heure</Text>
      <SlotGrid date={date} slots={slots ? slots.slots : null} value={heure} onChange={setHeure} />

      <Text style={styles.h2}>Précision (facultatif)</Text>
      <TextInput
        style={styles.note}
        value={notes}
        onChangeText={setNotes}
        placeholder="Un détail à nous indiquer ?"
        placeholderTextColor={COLORS.textMuted}
        multiline
        maxLength={300}
      />

      <Text style={styles.err}>{erreur ?? ' '}</Text>
      <Button title="Confirmer le rendez-vous" onPress={onConfirm} loading={envoi} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: COLORS.background},
  content: {padding: SPACING.md, paddingBottom: SPACING.xl * 2},
  h2: {fontSize: 16, fontWeight: '700', color: COLORS.text, marginTop: SPACING.lg, marginBottom: 10},
  muted: {color: COLORS.textMuted},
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
  serviceOn: {borderColor: COLORS.primary, borderWidth: 2, paddingVertical: 11, paddingHorizontal: 13},
  serviceInfo: {flex: 1},
  serviceName: {fontSize: 15, fontWeight: '600', color: COLORS.text},
  serviceSub: {fontSize: 13, color: COLORS.textMuted, marginTop: 1},
  price: {fontSize: 14, fontWeight: '700', color: COLORS.text},
  dateLong: {fontSize: 14, color: COLORS.textMuted, marginTop: 10, textTransform: 'capitalize'},
  note: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md - 2,
    padding: 12,
    fontSize: 15,
    color: COLORS.text,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  err: {color: COLORS.danger, fontSize: 13, marginTop: SPACING.sm, marginBottom: SPACING.sm, minHeight: 18},
});
