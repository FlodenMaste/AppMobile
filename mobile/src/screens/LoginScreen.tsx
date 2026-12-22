import React, {useState} from 'react';
import { KeyboardAvoidingView, Platform,ScrollView, StyleSheet, Text, View, } from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useAuth} from '../context/AuthContext';
import {Button, Field, Logo} from '../components/ui';
import {COLORS, SPACING} from '../theme';
import type {RootStackParamList} from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({navigation}: Props) {
  const {signIn} = useAuth();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);

  const onLogin = async () => {
    if (!email.trim() || !motDePasse) {
      setErreur('Renseignez votre e-mail et votre mot de passe.');
      return;
    }
    setChargement(true);
    setErreur(null);
    try {
      await signIn(email.trim(), motDePasse);
      // la navigation est gérée par RootNavigator selon le token
    } catch (e) {
      setErreur(e instanceof Error ? e.message : 'Connexion impossible');
    } finally {
      setChargement(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[styles.content, {paddingTop: insets.top + SPACING.xl}]}
        keyboardShouldPersistTaps="handled">
        <View style={styles.logo}>
          <Logo size={56} />
        </View>
        <Text style={styles.title}>Bon retour</Text>
        <Text style={styles.subtitle}>Connectez-vous pour gérer vos rendez-vous.</Text>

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
          label="Mot de passe"
          value={motDePasse}
          onChangeText={setMotDePasse}
          placeholder="6 caractères minimum"
          secureTextEntry
          textContentType="password"
        />

        <Text style={styles.err}>{erreur ?? ' '}</Text>

        <Button title="Se connecter" onPress={onLogin} loading={chargement} />
        <Button
          title="Créer un compte"
          variant="ghost"
          onPress={() => navigation.navigate('Register')}
          style={styles.secondary}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1, backgroundColor: COLORS.background},
  content: {padding: SPACING.lg, paddingBottom: SPACING.xl},
  logo: {marginBottom: SPACING.lg},
  title: {fontSize: 26, fontWeight: '700', color: COLORS.text},
  subtitle: {fontSize: 14, color: COLORS.textMuted, marginTop: 4, marginBottom: SPACING.md},
  err: {color: COLORS.danger, fontSize: 13, marginBottom: SPACING.sm, minHeight: 18},
  secondary: {marginTop: SPACING.sm},
});
