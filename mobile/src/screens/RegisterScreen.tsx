import React, {useState} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useAuth} from '../context/AuthContext';
import {Button, Field, Logo} from '../components/ui';
import {COLORS, SPACING} from '../theme';
import type {RootStackParamList} from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

const EMAIL_RE = /^\S+@\S+\.\S+$/;

export default function RegisterScreen({navigation}: Props) {
  const {signUp} = useAuth();
  const insets = useSafeAreaInsets();
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [telephone, setTelephone] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);

  const onRegister = async () => {
    if (!nom.trim()) {
      setErreur('Le nom est obligatoire.');
      return;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setErreur('Adresse e-mail invalide.');
      return;
    }
    if (motDePasse.length < 6) {
      setErreur('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }
    if (motDePasse !== confirmation) {
      setErreur('Les deux mots de passe ne correspondent pas.');
      return;
    }

    setChargement(true);
    setErreur(null);
    try {
      await signUp({
        nom: nom.trim(),
        email: email.trim(),
        mot_de_passe: motDePasse,
        telephone: telephone.trim() || undefined,
      });
    } catch (e) {
      setErreur(e instanceof Error ? e.message : 'Inscription impossible');
    } finally {
      setChargement(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[styles.content, {paddingTop: insets.top + SPACING.lg}]}
        keyboardShouldPersistTaps="handled">
        <View style={styles.logo}>
          <Logo size={48} />
        </View>
        <Text style={styles.title}>Créer un compte</Text>
        <Text style={styles.subtitle}>Quelques secondes suffisent pour réserver.</Text>

        <Field
          label="Nom complet"
          value={nom}
          onChangeText={setNom}
          placeholder="Awa Diop"
          textContentType="name"
        />
        <Field
          label="Adresse e-mail"
          value={email}
          onChangeText={setEmail}
          placeholder="awa@email.com"
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
        />
        <Field
          label="Téléphone (facultatif)"
          value={telephone}
          onChangeText={setTelephone}
          placeholder="77 123 45 67"
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
        />
        <Field
          label="Mot de passe"
          value={motDePasse}
          onChangeText={setMotDePasse}
          placeholder="6 caractères minimum"
          secureTextEntry
          textContentType="newPassword"
        />
        <Field
          label="Confirmer le mot de passe"
          value={confirmation}
          onChangeText={setConfirmation}
          placeholder="Retapez le mot de passe"
          secureTextEntry
        />

        <Text style={styles.err}>{erreur ?? ' '}</Text>

        <Button title="Créer mon compte" onPress={onRegister} loading={chargement} />
        <Button
          title="J’ai déjà un compte"
          variant="ghost"
          onPress={() => navigation.goBack()}
          style={styles.secondary}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1, backgroundColor: COLORS.background},
  content: {padding: SPACING.lg, paddingBottom: SPACING.xl},
  logo: {marginBottom: SPACING.md},
  title: {fontSize: 26, fontWeight: '700', color: COLORS.text},
  subtitle: {fontSize: 14, color: COLORS.textMuted, marginTop: 4, marginBottom: SPACING.md},
  err: {color: COLORS.danger, fontSize: 13, marginBottom: SPACING.sm, minHeight: 18},
  secondary: {marginTop: SPACING.sm},
});
