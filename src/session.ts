import AsyncStorage from '@react-native-async-storage/async-storage';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDocFromServer } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { auth, firestore } from './firebase';
import { User } from './types';

export function useSession() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(
    () =>
      onAuthStateChanged(auth, async (account) => {
        if (!account) {
          setUser(null);
          setLoading(false);
          return;
        }
        const key = `admin:${account.uid}`;
        const base = { uid: account.uid, email: account.email ?? '' };
        const cached = (await AsyncStorage.getItem(key)) === 'yes';
        setUser({ ...base, isAdmin: cached });
        setLoading(false);
        try {
          const isAdmin = (await getDocFromServer(doc(firestore, 'admins', account.uid))).exists();
          await AsyncStorage.setItem(key, isAdmin ? 'yes' : 'no');
          if (auth.currentUser?.uid === account.uid) setUser({ ...base, isAdmin });
        } catch {
          // Offline: keep the saved role
        }
      }),
    [],
  );

  return { user, loading };
}
