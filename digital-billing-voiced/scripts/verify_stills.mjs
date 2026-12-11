import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';

const entry = path.resolve('src/index.ts');
const outDir = path.resolve('output/checks');

console.log('Bundling composition...');
const serveUrl = await bundle({entryPoint: entry});
const comp = await selectComposition({serveUrl, id: 'SurePlusDigitalBillingVoiced'});
console.log(`Composition: ${comp.id} | ${comp.width}x${comp.height} @ ${comp.fps}fps | ${comp.durationInFrames} frames (${(comp.durationInFrames / comp.fps).toFixed(2)}s)`);

const frames = [
  {name: 's1_patient_ask.jpg', frame: 180},
  {name: 's2_frustration.jpg', frame: 390},
  {name: 's3_dashboard.jpg', frame: 560},
  {name: 's3_whatsapp.jpg', frame: 650},
  {name: 's4_transformation.jpg', frame: 850},
  {name: 's5_brand.jpg', frame: 1120},
];

for (const item of frames) {
  const f = Math.min(item.frame, comp.durationInFrames - 1);
  const out = path.join(outDir, item.name);
  await renderStill({
    composition: comp,
    serveUrl,
    frame: f,
    output: out,
    imageFormat: 'jpeg',
    timeoutInMilliseconds: 120000,
  });
  console.log(`Rendered ${item.name} at frame ${f}`);
}
