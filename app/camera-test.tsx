import { useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';

export default function CameraTest() {
  const [permission, requestPermission] = useCameraPermissions();
  const camRef = useRef<any>(null);

  if (!permission) {
    return <View style={styles.center}><Text>Chargement…</Text></View>;
  }
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={{ marginBottom: 12 }}>La caméra est requise.</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={{ color: '#fff', fontWeight: '600' }}>Autoriser</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <CameraView
        ref={camRef}
        style={{ flex: 1 }}
        facing="back"
        animateShutter={false}
        enableTorch={false}
      />
      <View style={styles.overlay}>
        <Text style={{ color: '#fff' }}>Si tu vois ceci avec l’aperçu, la caméra marche ✅</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  button: { backgroundColor: '#1f6feb', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  overlay: { position: 'absolute', bottom: 20, left: 0, right: 0, alignItems: 'center' },
});
