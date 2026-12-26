import { Image, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { categoryName } from '../categories';
import { Badge, Button, Chip, Header, statusInfo } from '../components/ui';
import { colors } from '../theme';
import { LocalReport, Status } from '../types';

export default function DetailScreen({ report, isAdmin, onStatus, onBack }: {
  report: LocalReport;
  isAdmin: boolean;
  onStatus: (status: Status) => void;
  onBack: () => void;
}) {
  return (
    <View style={styles.screen}>
      <Header title="Report" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.content}>
        <Image source={{ uri: `data:image/jpeg;base64,${report.photo}` }} style={styles.photo} />
        <Badge status={report.status} />
        <Text style={styles.title}>{report.title}</Text>
        <Text style={styles.meta}>{categoryName(report.category)} · {new Date(report.createdAt).toLocaleString()}</Text>
        {report.description ? <Text style={styles.body}>{report.description}</Text> : null}
        {report.lat !== null && (
          <Button outline title="Open location in Maps" onPress={() => Linking.openURL(`geo:${report.lat},${report.lng}?q=${report.lat},${report.lng}`)} />
        )}
        {isAdmin && (
          <>
            <Text style={styles.label}>Update status</Text>
            <View style={styles.chips}>
              {(Object.keys(statusInfo) as Status[]).map((s) => (
                <Chip key={s} label={statusInfo[s].label} active={report.status === s} onPress={() => onStatus(s)} />
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 16, gap: 12 },
  photo: { width: '100%', height: 260, borderRadius: 8 },
  title: { fontSize: 22, fontWeight: '800', color: colors.ink },
  meta: { color: colors.muted },
  body: { fontSize: 16, color: colors.ink, lineHeight: 23 },
  label: { fontWeight: '700', color: colors.ink, marginTop: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
