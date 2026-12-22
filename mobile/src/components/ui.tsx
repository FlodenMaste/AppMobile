import React from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import Icon, {IconName} from './Icon';
import {getBaseUrl} from '../config/api';
import {COLORS, RADIUS, SPACING} from '../theme';
import type {Appointment, User} from '../types';

/* --- Bouton --- */

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  style,
}: ButtonProps) {
  const isOff = disabled || loading;
  const bg =
    variant === 'primary'
      ? COLORS.primary
      : variant === 'secondary'
      ? COLORS.primaryLight
      : 'transparent';
  const fg =
    variant === 'primary'
      ? COLORS.onPrimary
      : variant === 'danger'
      ? COLORS.danger
      : COLORS.primary;
  const border =
    variant === 'ghost'
      ? COLORS.border
      : variant === 'danger'
      ? COLORS.danger
      : 'transparent';

  return (
    <Pressable
      onPress={onPress}
      disabled={isOff}
      style={({pressed}) => [
        styles.button,
        {
          backgroundColor: bg,
          borderColor: border,
          opacity: isOff ? 0.55 : 1,
          transform: [{scale: pressed ? 0.98 : 1}],
        },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon ? <Icon name={icon} size={18} color={fg} strokeWidth={2} /> : null}
          <Text style={[styles.buttonText, {color: fg}]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

/* --- Champ --- */

interface FieldProps extends TextInputProps {
  label: string;
  error?: string | null;
}

export function Field({label, error, style, ...rest}: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={COLORS.textMuted}
        style={[
          styles.input,
          rest.editable === false && styles.inputOff,
          !!error && styles.inputError,
          style,
        ]}
        {...rest}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

/* --- Carte --- */

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

/* --- Divers --- */

export function Screen({
  children,
  scroll,
}: {
  children: React.ReactNode;
  scroll?: React.ReactNode;
}) {
  return <View style={styles.screen}>{scroll ?? children}</View>;
}

export function Loader({label}: {label?: string}) {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={COLORS.primary} size="large" />
      {label ? <Text style={styles.muted}>{label}</Text> : null}
    </View>
  );
}

export function EmptyState({title, message}: {title: string; message?: string}) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyTitle}>{title}</Text>
      {message ? <Text style={styles.muted}>{message}</Text> : null}
    </View>
  );
}

/** Étiquette de statut. */
export function Badge({statut}: {statut: string}) {
  const map: Record<string, {bg: string; fg: string; label: string}> = {
    prevu: {bg: COLORS.successBg, fg: COLORS.success, label: 'Prévu'},
    annule: {bg: COLORS.dangerBg, fg: COLORS.danger, label: 'Annulé'},
    termine: {bg: COLORS.border, fg: COLORS.textMuted, label: 'Terminé'},
  };
  const c = map[statut] ?? {bg: COLORS.border, fg: COLORS.text, label: statut};
  return (
    <View style={[styles.badge, {backgroundColor: c.bg}]}>
      <Text style={[styles.badgeText, {color: c.fg}]}>{c.label}</Text>
    </View>
  );
}

/** Logo de l'application. */
export function Logo({size = 56}: {size?: number}) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        backgroundColor: COLORS.accent,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Icon name="calendarCheck" size={size * 0.5} color={COLORS.onAccent} strokeWidth={2} />
    </View>
  );
}

/** Photo de profil, ou initiales si aucune photo. */
export function Avatar({
  user,
  size = 44,
  onPress,
  uri,
}: {
  user: User | null;
  size?: number;
  onPress?: () => void;
  /** Aperçu local d'une photo qui vient d'être choisie */
  uri?: string | null;
}) {
  const source = uri
    ? {uri}
    : user?.photo_url
    ? {uri: `${getBaseUrl()}${user.photo_url}`}
    : null;
  const initiales = (user?.nom ?? '?')
    .split(' ')
    .filter(Boolean)
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityLabel="Profil"
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: COLORS.accent,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}>
      {source ? (
        <Image source={source} style={{width: size, height: size}} />
      ) : (
        <Text style={{fontWeight: '700', fontSize: size * 0.36, color: COLORS.onAccent}}>
          {initiales}
        </Text>
      )}
    </Pressable>
  );
}

const MOIS_COURT = ['janv', 'févr', 'mars', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc'];

/** Rendez-vous façon « ticket » : bloc de date jaune + détails. */
export function Ticket({rdv, onPress}: {rdv: Appointment; onPress?: () => void}) {
  const d = rdv.date_rdv;
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({pressed}) => [styles.ticket, pressed && styles.ticketPressed]}>
      <View style={styles.dateBlock}>
        <Text style={styles.dateDay}>{Number(d.slice(8, 10))}</Text>
        <Text style={styles.dateMonth}>{MOIS_COURT[Number(d.slice(5, 7)) - 1]}</Text>
      </View>
      <View style={styles.ticketInfo}>
        <Text style={styles.ticketTitle}>{rdv.service_nom}</Text>
        <Text style={styles.ticketSub}>
          {rdv.heure_rdv} · {rdv.duree_minutes} min
        </Text>
        <Badge statut={rdv.statut} />
      </View>
      {onPress ? <Icon name="chevronRight" color={COLORS.textMuted} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    gap: 8,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  buttonText: {fontSize: 15, fontWeight: '700'},
  field: {marginBottom: SPACING.sm + 4},
  label: {fontSize: 13, color: COLORS.textMuted, marginBottom: 5},
  input: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md - 2,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: COLORS.text,
    minHeight: 48,
  },
  inputOff: {backgroundColor: COLORS.primaryLight, color: COLORS.textMuted},
  inputError: {borderColor: COLORS.danger},
  error: {color: COLORS.danger, fontSize: 12, marginTop: 4},
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  screen: {flex: 1, backgroundColor: COLORS.background},
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
    backgroundColor: COLORS.background,
  },
  empty: {alignItems: 'center', padding: SPACING.xl},
  muted: {color: COLORS.textMuted, marginTop: SPACING.sm, textAlign: 'center'},
  emptyTitle: {fontSize: 16, fontWeight: '700', color: COLORS.text},
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 2,
    borderRadius: 9,
    alignSelf: 'flex-start',
  },
  badgeText: {fontSize: 12, fontWeight: '600'},
  ticket: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg - 2,
    padding: 10,
    marginBottom: 10,
  },
  ticketPressed: {opacity: 0.85},
  dateBlock: {
    width: 56,
    borderRadius: RADIUS.md - 2,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    paddingVertical: 8,
  },
  dateDay: {fontSize: 22, fontWeight: '800', color: COLORS.onAccent, lineHeight: 24},
  dateMonth: {fontSize: 12, color: COLORS.onAccent, textTransform: 'capitalize'},
  ticketInfo: {flex: 1, gap: 2},
  ticketTitle: {fontSize: 15, fontWeight: '700', color: COLORS.text},
  ticketSub: {fontSize: 13, color: COLORS.textMuted, marginBottom: 2},
});
