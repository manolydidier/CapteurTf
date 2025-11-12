import { useEffect, useState } from 'react';
import { Alert, KeyboardTypeOptions, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { getSettings, NamingSettings, saveSettings } from '../../lib/src/utils/filename';

export default function SettingsScreen() {
  const [s, setS] = useState<NamingSettings | null>(null);

  useEffect(() => { (async () => setS(await getSettings()))(); }, []);
  if (!s) return null;

  const update = <K extends keyof NamingSettings>(k: K, v: NamingSettings[K]) =>
    setS((prev) => (prev ? { ...prev, [k]: v } : prev));

  const save = async () => {
    if (!s) return;
    await saveSettings(s);
    Alert.alert('OK', 'Règles de renommage enregistrées.');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.h1}>Règles de renommage</Text>
      <Text style={styles.help}>
        Tokens: {'{date}'} {'{user}'} {'{type}'} {'{seq}'} {'{custom}'} — ex: {'{date}_{user}_{type}_{seq}'}
      </Text>

      <Field label="Pattern" value={s.pattern} onChange={(v) => update('pattern', v)} />
      <Field label="Nom utilisateur" value={s.user} onChange={(v) => update('user', v)} />
      <Field label="Type document" value={s.type} onChange={(v) => update('type', v)} />
      <Field label="Date format" value={s.dateFormat} onChange={(v) => update('dateFormat', v)} />
      <Field
        label="Séquence (prochain n°)"
        value={String(s.seq)}
        onChange={(v) => update('seq', Number(v) || 1)}
        keyboardType="numeric"
      />

      <TouchableOpacity style={styles.btn} onPress={save}>
        <Text style={styles.btnText}>Enregistrer</Text>
      </TouchableOpacity>
    </View>
  );
}

function Field(props: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  keyboardType?: KeyboardTypeOptions;
}) {
  const { label, value, onChange, keyboardType } = props;
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        style={styles.input}
        keyboardType={keyboardType}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12, backgroundColor: '#fff' },
  h1: { fontSize: 20, fontWeight: '700', marginBottom: 4 },
  help: { color: '#666', marginBottom: 8 },
  label: { fontWeight: '600', marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10 },
  btn: { marginTop: 10, backgroundColor: '#1f6feb', padding: 12, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700' },
});
