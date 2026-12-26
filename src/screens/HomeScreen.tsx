import { signOut } from 'firebase/auth';
import { useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge, Button, Chip, statusInfo } from '../components/ui';
import { categoryName } from '../categories';
import { auth } from '../firebase';
import { colors } from '../theme';
import { LocalReport, Status, User } from '../types';

const filters = ['all', 'pending', 'in_progress', 'resolved'] as const;

export default function HomeScreen({ user, reports, online, syncing, onSync, onOpen, onNew }: {
  user: User;
  reports: LocalReport[];
  online: boolean;
  syncing: boolean;
  onSync: () => void;
  onOpen: (id: string) => void;
  onNew: () => void;
}) {
  const [filter, setFilter] = useState<'all' | Status>('all');
  const shown = filter === 'all' ? reports : reports.filter((r) => r.status === filter);
  const waiting = reports.filter((r) => r.isNew || r.statusChanged).length;

  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        <View style={styles.row}>
          <Text style={styles.title}>{user.isAdmin ? 'PCIR Admin' : 'My Reports'}</Text>
          <Pressable onPress={() => signOut(auth)}>
            <Text style={styles.link}>Sign out</Text>
          </Pressable>
        </View>
        <Text style={styles.status}>
          {online ? '● Online' : '○ Offline'}
          {syncing ? ' · Syncing…' : waiting ? ` · ${waiting} waiting to sync` : ''}
        </Text>
      </View>

      <View style={styles.filters}>
        {filters.map((f) => (
          <Chip key={f} label={f === 'all' ? 'All' : statusInfo[f].label} active={filter === f} onPress={() => setFilter(f)} />
        ))}
      </View>

      <FlatList
        data={shown}
        keyExtractor={(item) => item.id}
        refreshing={syncing}
        onRefresh={onSync}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>No reports here yet.</Text>}
        renderItem={({ item }) => (
          <Pressable style={[styles.card, { borderLeftColor: statusInfo[item.status].color }]} onPress={() => onOpen(item.id)}>
            <Image source={{ uri: `data:image/jpeg;base64,${item.photo}` }} style={styles.thumb} />
            <View style={styles.info}>
              <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.meta}>{categoryName(item.category)} · {new Date(item.createdAt).toLocaleDateString()}</Text>
              <Badge status={item.status} />
              {(item.isNew || item.statusChanged) ? <Text style={styles.local}>Saved on phone</Text> : null}
            </View>
          </Pressable>
        )}
      />

      {!user.isAdmin && (
        <View style={styles.footer}>
          <Button title="+ Report an issue" onPress={onNew} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  top: { backgroundColor: colors.plum, padding: 18, gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: colors.paper, fontSize: 24, fontWeight: '800' },
  link: { color: colors.marigold, fontWeight: '700' },
  status: { color: colors.paper, opacity: 0.8 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 14 },
  list: { paddingHorizontal: 14, paddingBottom: 14, gap: 10 },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 40 },
  card: { flexDirection: 'row', backgroundColor: colors.card, borderRadius: 8, borderLeftWidth: 5, padding: 10, gap: 12 },
  thumb: { width: 76, height: 76, borderRadius: 6 },
  info: { flex: 1, gap: 4 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.ink },
  meta: { color: colors.muted, fontSize: 13 },
  local: { color: colors.muted, fontSize: 12, fontStyle: 'italic' },
  footer: { padding: 14 },
});
