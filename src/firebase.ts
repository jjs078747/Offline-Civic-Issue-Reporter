import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
import { initializeFirestore } from 'firebase/firestore';
import { firebaseConfig } from './config/firebaseConfig';

const app = initializeApp(firebaseConfig);

// getReactNativePersistence is missing from Firebase's public types
const { getReactNativePersistence } = firebaseAuth as any;

export const auth = firebaseAuth.initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const firestore = initializeFirestore(app, {
  experimentalAutoDetectLongPolling: true,
});
