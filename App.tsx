import NetInfo from '@react-native-community/netinfo';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { getReports, setStatus } from './src/db';
import AuthScreen from './src/screens/AuthScreen';
import DetailScreen from './src/screens/DetailScreen';
import HomeScreen from './src/screens/HomeScreen';
import NewReportScreen from './src/screens/NewReportScreen';
import { useSession } from './src/session';
import { syncReports } from './src/sync';
import { colors } from './src/theme';
import { LocalReport, User } from './src/types';

type Screen = { name: 'home' } | { name: 'new' } | { name: 'detail'; id: string };

function Main({ user }: { user: User }) {
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const [reports, setReports] = useState<LocalReport[]>([]);
  const [online, setOnline] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const running = useRef(false);
  const again = useRef(false);

  const refresh = useCallback(() => setReports(getReports(user)), [user]);
  const goHome = () => setScreen({ name: 'home' });

  const sync = useCallback(async () => {
    if (running.current) {
      again.current = true;
      return;
    }
    running.current = true;
    setSyncing(true);
    try {
      do {
        again.current = false;
        await syncReports(user);
      } while (again.current);
    } catch (error) {
      console.warn('Sync will retry later', error);
    }
    running.current = false;
    setSyncing(false);
    refresh();
  }, [user, refresh]);

  useEffect(() => {
    refresh();
    return NetInfo.addEventListener((state) => {
      const connected = !!state.isConnected && state.isInternetReachable !== false;
      setOnline(connected);
      if (connected) sync();
    });
  }, [refresh, sync]);

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen.name === 'home') return false;
      goHome();
      return true;
    });
    return () => back.remove();
  }, [screen]);

  function changed() {
    refresh();
    if (online) sync();
  }

  if (screen.name === 'new') {
    return <NewReportScreen user={user} onBack={goHome} onDone={() => { goHome(); changed(); }} />;
  }

  const report = screen.name === 'detail' && reports.find((r) => r.id === screen.id);
  if (report) {
    return (
      <DetailScreen
        report={report}
        isAdmin={user.isAdmin}
        onBack={goHome}
        onStatus={(status) => { setStatus(report.id, status); changed(); }}
      />
    );
  }

  return (
    <HomeScreen
      user={user}
      reports={reports}
      online={online}
      syncing={syncing}
      onSync={sync}
      onNew={() => setScreen({ name: 'new' })}
      onOpen={(id) => setScreen({ name: 'detail', id })}
    />
  );
}

export default function App() {
  const { user, loading } = useSession();

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <SafeAreaView style={styles.safe}>
        {loading ? <ActivityIndicator style={styles.loader} color={colors.marigold} /> : user ? <Main key={`${user.uid}-${user.isAdmin}`} user={user} /> : <AuthScreen />}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.plum },
  loader: { flex: 1 },
});
