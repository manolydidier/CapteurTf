import { Tabs } from 'expo-router';
import { useColorScheme } from 'react-native';

export default function TabsLayout() {
  const scheme = useColorScheme();
  const active = scheme === 'dark' ? '#fff' : '#000';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: active,
        headerShown: true,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Scanner' }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: 'Renommage' }}
      />
    </Tabs>
  );
}
