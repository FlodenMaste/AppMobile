module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  // React Navigation v7 et plusieurs libs RN sont livrées en ESM :
  // elles doivent être transformées par Babel, sinon Jest ne peut pas les importer.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-screens|react-native-safe-area-context|@react-native-async-storage|react-native-image-picker|react-native-gesture-handler|react-native-reanimated|axios)/)',
  ],
};
