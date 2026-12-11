import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';

const entry = path.resolve('src/index.ts');
const outDir = path.resolve('output/checks');

console.log('Bundling composition...');
const serveUrl = await bundle({entryPoint: entry});
const comp = await selectComposition({serveUrl, id: 'SurePlusHinglishAd'});
console.log(`Composition: ${comp.id} | ${comp.width}x${comp.height} @ ${comp.fps}fps | ${comp.durationInFrames} frames (${(comp.durationInFrames / comp.fps).toFixed(2)}s)`);

const frames = [
  {name: 's2_riya_living.jpg', frame: 195},
  {name: 's3_priya_bag.jpg', frame: 445},
  {name: 's5_arjun_wallet.jpg', frame: 940},
  {name: 's6_group_walk.jpg', frame: 1155},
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
