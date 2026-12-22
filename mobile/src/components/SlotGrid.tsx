import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {COLORS, RADIUS, SPACING} from '../theme';
import {isPastSlot} from '../utils/slots';
import type {Creneau} from '../types';

interface Props {
  date: string;
  slots: Creneau[] | null;
  value: string | null;
  onChange: (heure: string) => void;
  /** Heure qui reste choisissable même si elle apparaît prise (rendez-vous en cours de modification). */
  keep?: string | null;
}

const GAP = 8;

/** Grille de créneaux sur 4 colonnes : pris ou passés = grisés et barrés. */
export default function SlotGrid({date, slots, value, onChange, keep}: Props) {
  const {width} = useWindowDimensions();
  const size = Math.floor((width - SPACING.md * 2 - GAP * 3) / 4);

  if (!slots) {
    return <ActivityIndicator color={COLORS.primary} style={styles.loader} />;
  }
  if (slots.length === 0) {
    return <Text style={styles.empty}>Aucun créneau disponible ce jour.</Text>;
  }

  return (
    <View style={styles.grid}>
      {slots.map(s => {
        const libre = (s.disponible || s.heure === keep) && !isPastSlot(date, s.heure);
        const actif = s.heure === value;
        return (
          <Pressable
            key={s.heure}
            disabled={!libre}
            onPress={() => onChange(s.heure)}
            accessibilityState={{selected: actif, disabled: !libre}}
            style={[
              styles.slot,
              {width: size},
              !libre && styles.slotOff,
              actif && styles.slotOn,
            ]}>
            <Text
              style={[
                styles.slotText,
                !libre && styles.slotTextOff,
                actif && styles.slotTextOn,
              ]}>
              {s.heure}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {flexDirection: 'row', flexWrap: 'wrap', gap: GAP},
  slot: {
    paddingVertical: 11,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    alignItems: 'center',
  },
  slotOff: {opacity: 0.45},
  slotOn: {backgroundColor: COLORS.primary, borderColor: COLORS.primary},
  slotText: {fontSize: 14, fontWeight: '600', color: COLORS.text},
  slotTextOff: {color: COLORS.textMuted, textDecorationLine: 'line-through'},
  slotTextOn: {color: COLORS.onPrimary},
  loader: {marginVertical: SPACING.md},
  empty: {color: COLORS.textMuted, fontSize: 14},
});
