import Slider from '@react-native-community/slider';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImageManipulator from 'expo-image-manipulator';
import * as MediaLibrary from 'expo-media-library';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Image as RNImage, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { buildFileName } from '../lib/src/utils/filename';

export default function CropScreen() {
  const { uri } = useLocalSearchParams<{ uri?: string }>();
  const router = useRouter();

  const [margin, setMargin] = useState<number>(0.08);
  const [busy, setBusy] = useState(false);

  const process = async (enhance: boolean) => {
    if (!uri) return;

    try {
      setBusy(true);

      const size = await new Promise<{ width: number; height: number }>((resolve) => {
        RNImage.getSize(
          uri,
          (w, h) => resolve({ width: w, height: h }),
          () => resolve({ width: 1000, height: 750 })
        );
      });

      const { width, height } = size;
      const a4Ratio = Math.SQRT2; // ≈1.414
      const imgRatio = width / height;

      let cropW: number, cropH: number;
      if (imgRatio > a4Ratio) {
        cropH = height * (1 - 2 * margin);
        cropW = cropH * a4Ratio;
      } else {
        cropW = width * (1 - 2 * margin);
        cropH = cropW / a4Ratio;
      }

      const originX = (width - cropW) / 2;
      const originY = (height - cropH) / 2;

      // 1) Crop
      let result = await ImageManipulator.manipulateAsync(
        uri,
        [{ crop: { originX, originY, width: cropW, height: cropH } }],
        { compress: 1, format: ImageManipulator.SaveFormat.JPEG }
      );

      // 2) “Amélioration” simple : resize + légère compression
      if (enhance) {
        const targetW = 2000;
        const baseMax = Math.max(cropW, cropH);
        const scale = targetW / baseMax;
        const nextW = Math.round(cropW * scale);
        const nextH = Math.round(cropH * scale);
        result = await ImageManipulator.manipulateAsync(
          result.uri,
          [{ resize: { width: nextW, height: nextH } }],
          { compress: 0.9, format: ImageManipulator.SaveFormat.JPEG }
        );
      }

      // 3) Renommage + sauvegarde
      const fileName = await buildFileName('jpg', { type: 'scan' });
      const baseDir = FileSystem.cacheDirectory ?? FileSystem.documentDirectory ?? '';
const dest = baseDir + fileName;
      await FileSystem.copyAsync({ from: result.uri, to: dest });
      await MediaLibrary.saveToLibraryAsync(dest);

      router.replace('/'); // retour au scanner (onglet index)
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#111' }}>
      {!!uri && <RNImage source={{ uri }} style={styles.img} resizeMode="contain" />}
      <View style={styles.panel}>
        <Text style={styles.label}>Marge cadrage : {(margin * 100).toFixed(0)}%</Text>
        <Slider
          minimumValue={0}
          maximumValue={0.2}
          step={0.01}
          value={margin}
          onValueChange={(v) => setMargin(typeof v === 'number' ? v : Number(v))}
        />
        <View style={styles.row}>
          <TouchableOpacity style={styles.btn} onPress={() => process(false)} disabled={busy}>
            <Text style={styles.btnText}>Crop seul</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btn, styles.primary]} onPress={() => process(true)} disabled={busy}>
            <Text style={styles.btnText}>{busy ? '...' : 'Crop + Améliorer'}</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.hint}>MVP : A4 centré + marge. (Détection auto des bords → plus tard via plugin natif)</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  img: { flex: 1 },
  panel: { padding: 14, backgroundColor: '#222' },
  label: { color: '#fff', marginBottom: 8 },
  row: { flexDirection: 'row', gap: 10, marginTop: 10 },
  btn: { backgroundColor: '#333', padding: 12, borderRadius: 10, flex: 1, alignItems: 'center' },
  primary: { backgroundColor: '#1f6feb' },
  btnText: { color: '#fff', fontWeight: '600' },
  hint: { color: '#bbb', marginTop: 8, fontSize: 12 },
});
