// node render.mjs stills t1 t2 ...   |   node render.mjs video
import { chromium } from '/tmp/w/run/node_modules/playwright/index.mjs';
import { build } from 'esbuild';
import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { spawn } from 'node:child_process';

const js = (await build({ entryPoints: ['scene.js'], bundle: true, write: false, format: 'iife', globalName: 'S' })).outputFiles[0].text;
const fonts = Object.fromEntries([500, 700, 800].map((w) => [w, readFileSync(`node_modules/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-${w}-normal.woff2`).toString('base64')]));
const browser = await chromium.launch({
  executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('ERR', e.message));
await page.setContent('<html><body></body></html>');
await page.addScriptTag({ content: js });
await page.evaluate((f) => S.init(f), fonts);
const grab = async (t) => Buffer.from((await page.evaluate((x) => S.frame(x), t)).split(',')[1], 'base64');

const [mode, ...args] = process.argv.slice(2);
if (mode === 'stills') {
  for (const t of args.map(Number)) {
    const s = Date.now();
    writeFileSync(`still_${t}.jpg`, await grab(t));
    console.log(t, `${Date.now() - s} ms`);
  }
} else {
  const fps = 30, total = 64 * fps;
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-crf', '19', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', 'tmp.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
  const s = Date.now();
  for (let i = 0; i < total; i++) {
    if (!ff.stdin.write(await grab(i / fps))) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`${i}/${total} ${((Date.now() - s) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  const code = await new Promise((r) => ff.on('close', r));
  if (code === 0) renameSync('tmp.mp4', 'SmartWaste_Alat_3D.mp4');
  console.log('done', code);
}
await browser.close();
