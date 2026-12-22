import React, {useState} from 'react';
import {Alert, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useAuth} from '../context/AuthContext';
import {Avatar, Button, Field} from '../components/ui';
import Icon from '../components/Icon';
import {updateMe, uploadPhoto} from '../services/api';
import {formatDateShort} from '../utils/date';
import {COLORS, SPACING} from '../theme';

export default function ProfileScreen() {
  const {user, signOut, patchUser} = useAuth();
  const insets = useSafeAreaInsets();
  const [nom, setNom] = useState(user?.nom ?? '');
  const [telephone, setTelephone] = useState(user?.telephone ?? '');
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [localUri, setLocalUri] = useState<string | null>(null);

  const onSave = async () => {
    if (!nom.trim()) {
      setErreur('Le nom ne peut pas être vide.');
      return;
    }
    setEnvoi(true);
    setErreur(null);
    setMessage(null);
    try {
      patchUser(await updateMe({nom: nom.trim(), telephone: telephone.trim()}));
      setMessage('Profil enregistré.');
    } catch (e) {
      setErreur(e instanceof Error ? e.message : 'Enregistrement impossible');
    } finally {
      setEnvoi(false);
    }
  };

  const onPickPhoto = async () => {
    const res = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.7,
      maxWidth: 800,
      maxHeight: 800,
    });
    const asset = res.assets?.[0];
    if (!asset?.uri) {
      return;
    }
    setLocalUri(asset.uri);
    try {
      patchUser(await uploadPhoto(asset.uri));
      setMessage('Photo mise à jour.');
      setErreur(null);
    } catch (e) {
      setErreur(e instanceof Error ? e.message : 'Envoi impossible');
      setLocalUri(null);
    }
  };

  const onSignOut = () => {
    Alert.alert('Se déconnecter ?', undefined, [
      {text: 'Non', style: 'cancel'},
      {text: 'Oui', style: 'destructive', onPress: () => signOut()},
    ]);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, {paddingTop: insets.top + SPACING.md}]}
      keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Profil</Text>

      <View style={styles.header}>
        <Pressable onPress={onPickPhoto} accessibilityLabel="Changer la photo">
          <Avatar user={user} size={96} uri={localUri} />
          <View style={styles.camera}>
            <Icon name="camera" size={15} color={COLORS.onPrimary} />
          </View>
        </Pressable>
        <Text style={styles.nom}>{user?.nom}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        {user?.created_at ? (
          <Text style={styles.membre}>
            Membre depuis le {formatDateShort(user.created_at.slice(0, 10))}
          </Text>
        ) : null}
      </View>

      <Field label="Nom complet" value={nom} onChangeText={setNom} />
      <Field
        label="Téléphone"
        value={telephone}
        onChangeText={setTelephone}
        keyboardType="phone-pad"
        placeholder="+221 77 000 00 00"
      />
      <Field label="Adresse e-mail" value={user?.email ?? ''} editable={false} />

      {erreur ? <Text style={styles.err}>{erreur}</Text> : null}
      {message ? <Text style={styles.ok}>{message}</Text> : null}

      <Button title="Enregistrer" onPress={onSave} loading={envoi} style={styles.cta} />
      <Button
        title="Se déconnecter"
        icon="logout"
        variant="danger"
        onPress={onSignOut}
        style={styles.cta}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: COLORS.background},
  content: {paddingHorizontal: SPACING.md, paddingBottom: SPACING.xl * 2},
  title: {fontSize: 26, fontWeight: '700', color: COLORS.text},
  header: {alignItems: 'center', paddingVertical: SPACING.lg},
  camera: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.background,
  },
  nom: {fontSize: 20, fontWeight: '700', color: COLORS.text, marginTop: SPACING.sm + 4},
  email: {fontSize: 14, color: COLORS.textMuted, marginTop: 2},
  membre: {fontSize: 12, color: COLORS.textMuted, marginTop: 4},
  err: {color: COLORS.danger, fontSize: 13, marginTop: SPACING.xs},
  ok: {color: COLORS.success, fontSize: 13, marginTop: SPACING.xs},
  cta: {marginTop: SPACING.sm + 4},
});
