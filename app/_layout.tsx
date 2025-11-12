import { Stack } from 'expo-router';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  const scheme = useColorScheme();
  return (
    <SafeAreaProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: scheme === 'dark' ? '#111' : '#fff' },
          headerTitleStyle: { color: scheme === 'dark' ? '#fff' : '#000' },
          headerTintColor: scheme === 'dark' ? '#fff' : '#000',
        }}
      >
        {/* Le groupe de tabs (index + settings) */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        {/* Écran hors-tabs pour le cadrage */}
        <Stack.Screen name="crop" options={{ title: 'Cadrage' }} />
        {/* Si tu as une modale déjà existante, garde-la */}
      </Stack>
    </SafeAreaProvider>
  );
}
