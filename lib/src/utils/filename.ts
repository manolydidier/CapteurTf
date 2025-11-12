import AsyncStorage from '@react-native-async-storage/async-storage';

export type NamingSettings = {
  pattern: string;    // ex: {date}_{user}_{type}_{seq}
  user: string;       // "User"
  type: string;       // "Doc"
  seq: number;        // prochain numéro
  dateFormat: string; // "YYYYMMDD-HHmm"
};

const slug = (s: unknown): string =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();

export const getSettings = async (): Promise<NamingSettings> => {
  const raw = await AsyncStorage.getItem('namingSettings');
  return raw
    ? JSON.parse(raw)
    : { pattern: '{date}_{user}_{type}_{seq}', user: 'User', type: 'Doc', seq: 1, dateFormat: 'YYYYMMDD-HHmm' };
};

export const saveSettings = async (s: NamingSettings) =>
  AsyncStorage.setItem('namingSettings', JSON.stringify(s));

const pad = (n: number) => String(n).padStart(2, '0');
const formatDate = (d: Date, fmt: string) => {
  const Y = d.getFullYear();
  const M = pad(d.getMonth() + 1);
  const D = pad(d.getDate());
  const h = pad(d.getHours());
  const m = pad(d.getMinutes());
  const s = pad(d.getSeconds());
  return fmt.replace('YYYY', String(Y)).replace('MM', M).replace('DD', D).replace('HH', h).replace('mm', m).replace('ss', s);
};

export const buildFileName = async (
  ext: 'jpg' | 'png' | 'jpeg' = 'jpg',
  extras: Partial<{ user: string; type: string; custom: string }> = {}
): Promise<string> => {
  const s = await getSettings();
  const now = new Date();
  const seq = s.seq || 1;

  const tokens: Record<string, string> = {
    '{date}': formatDate(now, s.dateFormat || 'YYYYMMDD-HHmm'),
    '{user}': slug(extras.user ?? s.user ?? 'user'),
    '{type}': slug(extras.type ?? s.type ?? 'doc'),
    '{seq}': String(seq).padStart(3, '0'),
    '{custom}': slug(extras.custom ?? ''),
  };

  let name = s.pattern || '{date}_{user}_{type}_{seq}';
  Object.entries(tokens).forEach(([k, v]) => (name = name.split(k).join(v)));

  await saveSettings({ ...s, seq: seq + 1 });
  return `${name}.${ext}`;
};
