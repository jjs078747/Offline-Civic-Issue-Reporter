import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, StyleSheet, Text, View } from 'react-native';
import { Button, Field } from '../components/ui';
import { auth } from '../firebase';
import { colors } from '../theme';

export default function AuthScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isNew, setIsNew] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    try {
      const action = isNew ? createUserWithEmailAndPassword : signInWithEmailAndPassword;
      await action(auth, email.trim(), password);
    } catch (error: any) {
      const offline = error.code === 'auth/network-request-failed';
      Alert.alert('Could not continue', offline ? 'Connect to the internet to sign in.' : 'Check your email and password (6 characters or more).');
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding">
      <View style={styles.hero}>
        <Text style={styles.logo}>PCIR</Text>
        <View style={styles.rule} />
        <Text style={styles.name}>Pakistan Civic Issue Reporter</Text>
      </View>
      <View style={styles.form}>
        <Field placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <Field placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
        <Button title={isNew ? 'Create account' : 'Sign in'} onPress={submit} busy={busy} />
        <Button outline title={isNew ? 'I already have an account' : 'Create a new account'} onPress={() => setIsNew(!isNew)} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  hero: { flex: 1, backgroundColor: colors.plum, justifyContent: 'flex-end', padding: 28 },
  logo: { color: colors.paper, fontSize: 56, fontWeight: '900', letterSpacing: 4 },
  rule: { width: 64, height: 6, backgroundColor: colors.marigold, marginVertical: 10 },
  name: { color: colors.paper, fontSize: 17 },
  form: { padding: 24, gap: 12 },
});
