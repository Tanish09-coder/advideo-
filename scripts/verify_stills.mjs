import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';

const entry = path.resolve('src/index.ts');
const outDir = path.resolve('output/checks');

console.log('Bundling composition...');
const serveUrl = await bundle({entryPoint: entry});
const comp = await selectComposition({serveUrl, id: 'SurePlusLostTime'});
console.log(`Composition: ${comp.id} | ${comp.width}x${comp.height} @ ${comp.fps}fps | ${comp.durationInFrames} frames (${(comp.durationInFrames / comp.fps).toFixed(2)}s)`);

const frames = [
  {name: 's1_morning.jpg', frame: 135},
  {name: 's2_missed.jpg', frame: 390},
  {name: 's3_realisation.jpg', frame: 585},
  {name: 's4_dashboard.jpg', frame: 775},
  {name: 's4_whatsapp.jpg', frame: 940},
  {name: 's5_difference.jpg', frame: 1085},
  {name: 's6_brand.jpg', frame: 1320},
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
