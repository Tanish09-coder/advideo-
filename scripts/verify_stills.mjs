import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';

const entry = path.resolve('src/index.ts');
const outDir = path.resolve('output/checks');

console.log('Bundling composition...');
const serveUrl = await bundle({entryPoint: entry});
const comp = await selectComposition({serveUrl, id: 'SurePlusAd'});
console.log(`Composition: ${comp.id} | ${comp.width}x${comp.height} @ ${comp.fps}fps | ${comp.durationInFrames} frames (${(comp.durationInFrames / comp.fps).toFixed(2)}s)`);

const frames = [
  {name: 's1_clinic.jpg', frame: 35},
  {name: 's1_montage.jpg', frame: 165},
  {name: 's4_jiya_prob.jpg', frame: 1180},
  {name: 's6_group.jpg', frame: 1960},
  {name: 's7_brand.jpg', frame: 2380},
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
