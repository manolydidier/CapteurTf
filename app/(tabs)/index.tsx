import { useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const camRef = useRef<any>(null);
  const router = useRouter();

  if (!permission) {
    return <View style={styles.center}><Text>Chargement…</Text></View>;
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={{ marginBottom: 12 }}>Autorise l’accès à la caméra.</Text>
        <TouchableOpacity style={[styles.btn, styles.primary]} onPress={requestPermission}>
          <Text style={styles.btnText}>Autoriser</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const snap = async () => {
    try {
      const pic = await camRef.current?.takePictureAsync?.({ quality: 1, skipProcessing: true });
      if (pic?.uri) router.push({ pathname: '/crop', params: { uri: pic.uri } });
    } catch (e) {
      console.log('takePicture error', e);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <CameraView
        ref={camRef}
        style={{ flex: 1 }}
        facing="back"
        animateShutter={false}
        enableTorch={false}
      >
        <View style={styles.a4} pointerEvents="none" />
      </CameraView>

      <View style={styles.toolbar}>
        <TouchableOpacity style={styles.btn} onPress={() => router.push('/settings')}>
          <Text style={styles.btnText}>Renommage</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btn, styles.primary]} onPress={snap}>
          <Text style={styles.btnText}>Capturer</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  toolbar: { position: 'absolute', bottom: 20, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-around' },
  btn: { backgroundColor: '#111a', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  primary: { backgroundColor: '#1f6feb' },
  btnText: { color: '#fff', fontWeight: '600' },
  a4: { position: 'absolute', top: '15%', left: '10%', right: '10%', bottom: '25%', borderWidth: 2, borderColor: '#00E5FF88', borderStyle: 'dashed', borderRadius: 8 },
});
