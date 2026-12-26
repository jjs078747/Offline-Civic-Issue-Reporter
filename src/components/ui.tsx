import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colors } from '../theme';
import { Status } from '../types';

export const statusInfo: Record<Status, { label: string; color: string }> = {
  pending: { label: 'Pending', color: colors.brick },
  in_progress: { label: 'In Progress', color: colors.sky },
  resolved: { label: 'Resolved', color: colors.leaf },
};

export function Button({ title, onPress, busy, outline }: {
  title: string;
  onPress: () => void;
  busy?: boolean;
  outline?: boolean;
}) {
  return (
    <Pressable style={[styles.button, outline && styles.outline]} onPress={onPress} disabled={busy}>
      {busy ? (
        <ActivityIndicator color={colors.marigold} />
      ) : (
        <Text style={[styles.buttonText, outline && styles.outlineText]}>{title}</Text>
      )}
    </Pressable>
  );
}

export function Field(props: TextInputProps) {
  return <TextInput placeholderTextColor={colors.muted} {...props} style={[styles.field, props.multiline && styles.multiline]} />;
}

export function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable style={[styles.chip, active && styles.chipActive]} onPress={onPress}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

export function Badge({ status }: { status: Status }) {
  const { label, color } = statusInfo[status];
  return (
    <View style={[styles.badge, { borderColor: color }]}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

export function Header({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.header}>
      <Pressable onPress={onBack} hitSlop={12}>
        <Text style={styles.back}>‹</Text>
      </Pressable>
      <Text style={styles.headerTitle}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  button: { backgroundColor: colors.plum, borderRadius: 8, padding: 15, alignItems: 'center' },
  outline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.plum },
  buttonText: { color: colors.paper, fontWeight: '700', fontSize: 16 },
  outlineText: { color: colors.plum },
  field: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, borderRadius: 8, padding: 13, fontSize: 16, color: colors.ink },
  multiline: { minHeight: 100, textAlignVertical: 'top' },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 4, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card },
  chipActive: { backgroundColor: colors.marigold, borderColor: colors.marigold },
  chipText: { color: colors.muted },
  chipTextActive: { color: colors.ink, fontWeight: '700' },
  badge: { borderWidth: 1.5, borderRadius: 4, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start' },
  badgeText: { fontSize: 12, fontWeight: '700' },
  header: { backgroundColor: colors.plum, flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 18, paddingVertical: 14 },
  back: { color: colors.marigold, fontSize: 32, lineHeight: 34 },
  headerTitle: { color: colors.paper, fontSize: 19, fontWeight: '700' },
});
