import React, {useMemo, useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import Icon from './Icon';
import {COLORS, RADIUS, SPACING} from '../theme';
import {todayISO} from '../utils/date';

interface Props {
  /** Date choisie, "AAAA-MM-JJ" */
  value: string;
  onChange: (iso: string) => void;
  /** Première date réservable, "AAAA-MM-JJ" */
  minDate: string;
  /** Dernière date réservable, "AAAA-MM-JJ" */
  maxDate: string;
}

const MOIS = [
  'Janvier',
  'Février',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juillet',
  'Août',
  'Septembre',
  'Octobre',
  'Novembre',
  'Décembre',
];
const SEMAINE = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

const pad = (n: number) => String(n).padStart(2, '0');
const toISO = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
const parse = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return {y, m: m - 1, d};
};

/** Calendrier mensuel (lundi en premier) : les jours hors période sont grisés. */
export default function Calendar({value, onChange, minDate, maxDate}: Props) {
  const start = parse(value || minDate);
  const [view, setView] = useState({y: start.y, m: start.m});
  const today = todayISO(0);
  const min = parse(minDate);
  const max = parse(maxDate);

  const index = view.y * 12 + view.m;
  const canPrev = index > min.y * 12 + min.m;
  const canNext = index < max.y * 12 + max.m;
  const shift = (delta: number) => {
    const t = index + delta;
    setView({y: Math.floor(t / 12), m: t % 12});
  };

  const weeks = useMemo(() => {
    const first = (new Date(Date.UTC(view.y, view.m, 1)).getUTCDay() + 6) % 7;
    const total = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate();
    const cells: (number | null)[] = Array(first).fill(null);
    for (let d = 1; d <= total; d++) {
      cells.push(d);
    }
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }
    const rows: (number | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) {
      rows.push(cells.slice(i, i + 7));
    }
    return rows;
  }, [view]);

  return (
    <View style={styles.box}>
      <View style={styles.head}>
        <Pressable
          onPress={() => shift(-1)}
          disabled={!canPrev}
          hitSlop={8}
          accessibilityLabel="Mois précédent"
          style={[styles.nav, !canPrev && styles.navOff]}>
          <Icon name="chevronLeft" color={COLORS.primary} />
        </Pressable>
        <Text style={styles.title}>
          {MOIS[view.m]} {view.y}
        </Text>
        <Pressable
          onPress={() => shift(1)}
          disabled={!canNext}
          hitSlop={8}
          accessibilityLabel="Mois suivant"
          style={[styles.nav, !canNext && styles.navOff]}>
          <Icon name="chevronRight" color={COLORS.primary} />
        </Pressable>
      </View>

      <View style={styles.row}>
        {SEMAINE.map((s, i) => (
          <Text key={i} style={styles.weekday}>
            {s}
          </Text>
        ))}
      </View>

      {weeks.map((week, wi) => (
        <View key={wi} style={styles.row}>
          {week.map((d, di) => {
            if (d === null) {
              return <View key={di} style={styles.cell} />;
            }
            const iso = toISO(view.y, view.m, d);
            const off = iso < minDate || iso > maxDate;
            const selected = iso === value;
            const isToday = iso === today;
            return (
              <Pressable
                key={di}
                disabled={off}
                onPress={() => onChange(iso)}
                accessibilityLabel={`${d} ${MOIS[view.m]} ${view.y}`}
                accessibilityState={{selected, disabled: off}}
                style={styles.cell}>
                <View
                  style={[
                    styles.day,
                    isToday && !selected && styles.today,
                    selected && styles.daySelected,
                  ]}>
                  <Text
                    style={[
                      styles.dayText,
                      off && styles.dayTextOff,
                      selected && styles.dayTextSelected,
                    ]}>
                    {d}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.sm + 4,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  title: {fontSize: 16, fontWeight: '700', color: COLORS.text},
  nav: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navOff: {opacity: 0.3},
  row: {flexDirection: 'row'},
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
    paddingVertical: 6,
  },
  cell: {flex: 1, height: 42, alignItems: 'center', justifyContent: 'center'},
  day: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  today: {borderWidth: 1.5, borderColor: COLORS.accent},
  daySelected: {backgroundColor: COLORS.primary},
  dayText: {fontSize: 15, color: COLORS.text},
  dayTextOff: {color: COLORS.textMuted, opacity: 0.35},
  dayTextSelected: {color: COLORS.onPrimary, fontWeight: '700'},
});
