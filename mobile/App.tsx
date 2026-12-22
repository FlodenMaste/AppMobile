import React, {useEffect, useState} from 'react';
import {StatusBar, StyleSheet, Text, View} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {AuthProvider} from './src/context/AuthContext';
import RootNavigator from './src/navigation/RootNavigator';
import {detectBackend} from './src/config/api';
import {initHttp} from './src/services/http';
import {COLORS} from './src/theme';

function App() {
  const [pret, setPret] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  // 
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        await detectBackend();
        await initHttp();
      } catch (e) {
        if (alive) {
          setErreur(e instanceof Error ? e.message : 'Initialisation impossible');
        }
      } finally {
        if (alive) {
          setPret(true);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  if (!pret) {
    return (
      <View style={styles.splash}>
        <Text style={styles.splashLogo}>📅</Text>
        <Text style={styles.splashText}>Recherche du serveur…</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
      {erreur ? (
        <View style={styles.erreur}>
          <Text style={styles.erreurTxt}>{erreur}</Text>
        </View>
      ) : null}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashLogo: {fontSize: 40},
  splashText: {color: COLORS.textMuted, marginTop: 12},
  erreur: {position: 'absolute', bottom: 0, left: 0, right: 0},
  erreurTxt: {color: COLORS.danger, fontSize: 11, textAlign: 'center'},
});

export default App;
