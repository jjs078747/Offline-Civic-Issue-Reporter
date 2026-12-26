import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { suggestCategory } from '../ai';
import { categories, categoryName } from '../categories';
import { Button, Chip, Field, Header } from '../components/ui';
import { addReport } from '../db';
import { colors } from '../theme';
import { User } from '../types';

type Coords = { lat: number; lng: number };

async function compress(uri: string) {
  const image = await ImageManipulator.manipulate(uri).resize({ width: 720 }).renderAsync();
  const result = await image.saveAsync({ base64: true, format: SaveFormat.JPEG, compress: 0.5 });
  return result.base64!;
}

async function findLocation(): Promise<Coords | null> {
  try {
    const { granted } = await Location.requestForegroundPermissionsAsync();
    if (!granted) return null;
    const position =
      (await Location.getLastKnownPositionAsync({ maxAge: 60000 })) ??
      (await Promise.race([
        Location.getCurrentPositionAsync(),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 15000)),
      ]));
    return position && { lat: position.coords.latitude, lng: position.coords.longitude };
  } catch {
    return null;
  }
}

export default function NewReportScreen({ user, onDone, onBack }: { user: User; onDone: () => void; onBack: () => void }) {
  const [photo, setPhoto] = useState('');
  const [coords, setCoords] = useState<Coords | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [hint, setHint] = useState('');
  const [busy, setBusy] = useState(false);

  async function pickPhoto(fromCamera: boolean) {
    if (fromCamera && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
      Alert.alert('Camera permission is needed');
      return;
    }
    const open = fromCamera ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync;
    const result = await open({ mediaTypes: ['images'], quality: 0.8 });
    if (result.canceled) return;

    const { uri } = result.assets[0];
    setBusy(true);
    setCategory('');
    setHint('Checking the photo…');
    try {
      setPhoto(await compress(uri));
      const guess = await suggestCategory(uri);
      if (guess) {
        setCategory(guess.category);
        setHint(`AI suggestion: ${categoryName(guess.category)} (${Math.round(guess.confidence * 100)}%). Change it if wrong.`);
      } else {
        setHint('AI is not sure. Please choose a category.');
      }
    } catch (error) {
      console.warn(error);
      setHint('AI could not read this photo. Please choose a category.');
    }
    setBusy(false);
    if (fromCamera) setCoords(await findLocation());
  }

  function save() {
    if (!photo || !title.trim() || !category) {
      Alert.alert('Add a photo, a title and a category');
      return;
    }
    const now = Date.now();
    addReport({
      id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
      userId: user.uid,
      title: title.trim(),
      description: description.trim(),
      category,
      status: 'pending',
      lat: coords?.lat ?? null,
      lng: coords?.lng ?? null,
      photo,
      createdAt: now,
      updatedAt: now,
    });
    onDone();
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding">
      <Header title="New report" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {photo ? <Image source={{ uri: `data:image/jpeg;base64,${photo}` }} style={styles.photo} /> : null}
        <Button title="Take photo" onPress={() => pickPhoto(true)} busy={busy} />
        <Button outline title="Choose from gallery" onPress={() => pickPhoto(false)} busy={busy} />
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}

        <Text style={styles.label}>Category</Text>
        <View style={styles.chips}>
          {categories.map((c) => (
            <Chip key={c} label={categoryName(c)} active={category === c} onPress={() => setCategory(c)} />
          ))}
        </View>

        <Field placeholder="Title, e.g. Broken road near school" value={title} onChangeText={setTitle} maxLength={80} />
        <Field placeholder="Details and nearby landmark" value={description} onChangeText={setDescription} multiline maxLength={500} />

        <Button outline title={coords ? 'Location added ✓' : 'Add current location'} onPress={async () => {
          const found = await findLocation();
          setCoords(found);
          if (!found) Alert.alert('Location not found', 'Turn on GPS and try again.');
        }} />
        <Button title="Save report" onPress={save} busy={busy} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 16, gap: 12 },
  photo: { width: '100%', height: 220, borderRadius: 8 },
  hint: { backgroundColor: '#FCEBC2', color: colors.ink, padding: 10, borderRadius: 6 },
  label: { fontWeight: '700', color: colors.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
