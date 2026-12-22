import React, {useCallback, useEffect, useState} from 'react';
import {Alert, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {cancelAppointment, getAppointments, getSlots, updateAppointment} from '../services/api';
import {Badge, Button, Card, Loader} from '../components/ui';
import Calendar from '../components/Calendar';
import SlotGrid from '../components/SlotGrid';
import {formatDateLong, todayISO} from '../utils/date';
import {formatFCFA} from '../utils/format';
import {COLORS, RADIUS, SPACING} from '../theme';
import type {Appointment, SlotsResponse} from '../types';
import {ApiError} from '../types';
import type {RootStackParamList} from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'AppointmentDetail'>;

export default function AppointmentDetailScreen({navigation, route}: Props) {
  const {id} = route.params;
  const [rdv, setRdv] = useState<Appointment | null>(null);
  const [chargement, setChargement] = useState(true);
  const [date, setDate] = useState('');
  const [heure, setHeure] = useState('');
  const [slots, setSlots] = useState<SlotsResponse | null>(null);
  const [notes, setNotes] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const list = await getAppointments('all');
      const found = list.find(a => a.id === id) ?? null;
      setRdv(found);
      if (found) {
        setDate(found.date_rdv);
        setHeure(found.heure_rdv);
        setNotes(found.notes ?? '');
      }
    } catch (e) {
      setErreur(e instanceof Error ? e.message : 'Chargement impossible');
    } finally {
      setChargement(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  // Créneaux disponibles pour la date affichée
  useEffect(() => {
    if (!rdv || !date) {
      return;
    }
    let alive = true;
    setSlots(null);
    (async () => {
      try {
        const res = await getSlots(date);
        if (alive) {
          setSlots(res);
        }
      } catch {
        if (alive) {
          setSlots({date, slots: []});
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [rdv, date]);

  // Changer de jour : on garde l'heure actuelle seulement si c'est le jour d'origine
  const onPickDate = (iso: string) => {
    if (!rdv) {
      return;
    }
    setDate(iso);
    setHeure(iso === rdv.date_rdv ? rdv.heure_rdv : '');
    setErreur(null);
  };

  const onSave = async () => {
    if (!rdv) {
      return;
    }
    if (!heure) {
      setErreur('Choisissez une heure.');
      return;
    }
    setEnvoi(true);
    setErreur(null);
    try {
      const maj = await updateAppointment(rdv.id, {date_rdv: date, heure_rdv: heure, notes});
      setRdv(maj);
      Alert.alert('Rendez-vous modifié', `${formatDateLong(maj.date_rdv)} à ${maj.heure_rdv}`);
    } catch (e) {
      setErreur(
        e instanceof ApiError || e instanceof Error ? e.message : 'Modification impossible',
      );
      if (e instanceof ApiError && e.status === 409) {
        setSlots(null);
        try {
          setSlots(await getSlots(date));
        } catch {
          /* ignoré */
        }
      }
    } finally {
      setEnvoi(false);
    }
  };

  const onCancel = () => {
    if (!rdv) {
      return;
    }
    Alert.alert(
      'Annuler ce rendez-vous ?',
      `${rdv.service_nom} · ${formatDateLong(rdv.date_rdv)} à ${rdv.heure_rdv}`,
      [
        {text: 'Le garder', style: 'cancel'},
        {
          text: 'Annuler le rendez-vous',
          style: 'destructive',
          onPress: async () => {
            try {
              setRdv(await cancelAppointment(rdv.id));
            } catch (e) {
              setErreur(e instanceof Error ? e.message : 'Annulation impossible');
            }
          },
        },
      ],
    );
  };

  if (chargement) {
    return <Loader label="Chargement…" />;
  }
  if (!rdv) {
    return (
      <View style={styles.screen}>
        <Text style={styles.absent}>Rendez-vous introuvable.</Text>
      </View>
    );
  }

  const modifiable = rdv.statut === 'prevu';

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">
      <Card>
        <View style={styles.tete}>
          <View style={styles.flex1}>
            <Text style={styles.service}>{rdv.service_nom}</Text>
            <Text style={styles.prix}>
              {formatFCFA(rdv.prix)} FCFA · {rdv.duree_minutes} min
            </Text>
          </View>
          <Badge statut={rdv.statut} />
        </View>
        <View style={styles.separator} />
        <Text style={styles.quand}>{formatDateLong(rdv.date_rdv)}</Text>
        <Text style={styles.heure}>{rdv.heure_rdv}</Text>
      </Card>

      {modifiable ? (
        <>
          <Text style={styles.h2}>Nouvelle date</Text>
          <Calendar
            value={date}
            onChange={onPickDate}
            minDate={todayISO(0)}
            maxDate={todayISO(90)}
          />

          <Text style={styles.h2}>Nouvelle heure</Text>
          <SlotGrid
            date={date}
            slots={slots ? slots.slots : null}
            value={heure}
            onChange={setHeure}
            keep={date === rdv.date_rdv ? rdv.heure_rdv : null}
          />

          <Text style={styles.h2}>Précision</Text>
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
          <Button title="Enregistrer les modifications" onPress={onSave} loading={envoi} />
          <Button
            title="Annuler le rendez-vous"
            icon="x"
            variant="danger"
            onPress={onCancel}
            style={styles.cta}
          />
        </>
      ) : (
        <Card>
          <Text style={styles.infoTxt}>
            {rdv.statut === 'annule'
              ? 'Ce rendez-vous a été annulé. Il reste consultable dans votre historique.'
              : 'Ce rendez-vous est terminé et ne peut plus être modifié.'}
          </Text>
          <Button
            title="Retour à mes rendez-vous"
            variant="secondary"
            onPress={() => navigation.navigate('Tabs', {screen: 'Appointments'})}
            style={styles.cta}
          />
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: COLORS.background},
  content: {padding: SPACING.md, paddingBottom: SPACING.xl * 2},
  tete: {flexDirection: 'row', alignItems: 'flex-start'},
  flex1: {flex: 1},
  service: {fontSize: 20, fontWeight: '700', color: COLORS.text},
  prix: {fontSize: 14, color: COLORS.textMuted, marginTop: 4},
  separator: {height: 1, backgroundColor: COLORS.border, marginVertical: SPACING.sm + 4},
  quand: {fontSize: 15, color: COLORS.text, textTransform: 'capitalize'},
  heure: {fontSize: 26, fontWeight: '800', color: COLORS.primary, marginTop: 2},
  h2: {fontSize: 16, fontWeight: '700', color: COLORS.text, marginTop: SPACING.lg, marginBottom: 10},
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
  cta: {marginTop: SPACING.sm},
  infoTxt: {color: COLORS.textMuted, fontSize: 14, lineHeight: 20},
  absent: {textAlign: 'center', marginTop: SPACING.xl, color: COLORS.textMuted, fontSize: 16},
});
