const fs = require('fs');
const path = require('path');

const base = 'https://huggingface.co/ishruq/mohona-models/resolve/main/civic';
const folder = path.join(__dirname, '..', 'assets', 'model');

async function get(name) {
  const response = await fetch(`${base}/${name}`);
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

async function main() {
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, 'civic.onnx'), await get('model.onnx'));

  const info = JSON.parse(await get('labels.json'));
  const labels = Object.values(info).find(Array.isArray) ?? info.classes;
  const threshold = info.threshold ?? info.not_sure_threshold ?? 0.6;
  const temperature = info.temperature ?? info.calibration_temperature ?? 0.7;
  if (!labels || typeof labels[0] !== 'string') {
    throw new Error(`Unexpected labels.json: ${JSON.stringify(info)}`);
  }

  fs.writeFileSync(
    path.join(folder, 'labels.json'),
    JSON.stringify({ labels, threshold, temperature }, null, 2),
  );
  console.log('Model ready:', labels.join(', '));
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
