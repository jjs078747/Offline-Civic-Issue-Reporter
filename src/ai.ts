import { Asset } from 'expo-asset';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { decode } from 'jpeg-js';
import { InferenceSession, Tensor } from 'onnxruntime-react-native';
import model from '../assets/model/labels.json';
import { modelLabels } from './categories';

const SIZE = 224;
let session: Promise<InferenceSession> | null = null;

async function loadModel() {
  const asset = Asset.fromModule(require('../assets/model/civic.onnx'));
  await asset.downloadAsync();
  return InferenceSession.create(asset.localUri!.replace('file://', ''));
}

async function readPixels(uri: string) {
  const image = await ImageManipulator.manipulate(uri).resize({ width: SIZE, height: SIZE }).renderAsync();
  const { base64 } = await image.saveAsync({ base64: true, format: SaveFormat.JPEG, compress: 0.9 });
  const bytes = Uint8Array.from(atob(base64!), (c) => c.charCodeAt(0));
  const { data } = decode(bytes, { useTArray: true });

  const area = SIZE * SIZE;
  const pixels = new Float32Array(3 * area);
  for (let i = 0; i < area; i++) {
    for (let channel = 0; channel < 3; channel++) {
      pixels[channel * area + i] = data[i * 4 + channel] / 255;
    }
  }
  return pixels;
}

export async function suggestCategory(uri: string) {
  session ??= loadModel().catch((error) => {
    session = null;
    throw error;
  });
  const runner = await session;
  const input = new Tensor('float32', await readPixels(uri), [1, 3, SIZE, SIZE]);
  const { logits } = await runner.run({ image: input });

  const scores = Array.from(logits.data as Float32Array, (value) => value / model.temperature);
  const top = Math.max(...scores);
  const confidence = 1 / scores.reduce((sum, value) => sum + Math.exp(value - top), 0);

  if (confidence < model.threshold) return null;
  return { category: modelLabels[scores.indexOf(top)], confidence };
}
