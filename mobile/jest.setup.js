/**
 * Mocks globaux pour les tests Jest.
 * AsyncStorage et le sélecteur d'images sont des modules natifs :
 * ils ne fonctionnent pas dans l'environnement de test.
 */
jest.mock('@react-native-async-storage/async-storage', () => {
  const store = new Map();
  return {
    __esModule: true,
    default: {
      getItem: jest.fn(async key =>
        store.has(key) ? store.get(key) : null,
      ),
      setItem: jest.fn(async (key, value) => {
        store.set(key, String(value));
      }),
      removeItem: jest.fn(async key => {
        store.delete(key);
      }),
      clear: jest.fn(async () => {
        store.clear();
      }),
    },
  };
});

jest.mock('react-native-image-picker', () => ({
  launchImageLibrary: jest.fn(async () => ({assets: []})),
  launchCamera: jest.fn(async () => ({assets: []})),
}));

// App.tsx interroge /api/health au démarrage : on simule un serveur présent.
global.fetch = jest.fn(async () => ({
  ok: true,
  status: 200,
  json: async () => ({ok: true}),
}));
