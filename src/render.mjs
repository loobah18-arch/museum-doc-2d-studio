import fs from 'node:fs';
import path from 'node:path';
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import { chromium } from 'playwright';
import { pickCase } from './script_data.mjs';
import { fetchCasePhotos } from './fetch_photos.mjs';
import { writeSuspenseMusic } from './music.mjs';
import { muxDocumentary } from './mux.mjs';

const run = promisify(execFile);
const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'out');
const WORK = path.join(ROOT, 'work');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(WORK, { recursive: true });

async function mp3Dur(file) {
  const { stdout } = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', file]);
  return Math.max(1.2, Number(stdout.trim()) || 3.0);
}

const topic = process.env.TOPIC || '1990 Midnight Museum Heist';
const c = pickCase(topic);
console.log(`[doc-2d] case=${c.title} (${c.beats.length} beats)`);

const photos = await fetchCasePhotos(c.photos, path.join(WORK, 'photos'));

const ttsInput = path.join(WORK, 'tts_in.json');
fs.writeFileSync(ttsInput, JSON.stringify({ voice: c.voice, rate: '+8%', outDir: path.join(WORK, 'audio'), lines: c.beats.map((b) => b.line) }));
const { stdout: ttsJson } = await run('python3', [path.join(ROOT, 'src', 'tts.py'), ttsInput]);
const ttsRows = JSON.parse(ttsJson);

let cursor = 0.25;
const gap = 0.34;
const beats = [];
const voiceEntries = [];
for (let i = 0; i < c.beats.length; i++) {
  const dur = await mp3Dur(ttsRows[i].mp3);
  beats.push({
    ...c.beats[i],
    start: cursor,
    dur: dur + gap,
    words: ttsRows[i].words.length ? ttsRows[i].words : c.beats[i].line.split(/\s+/).map((w, wi, arr) => ({ text: w, offset: (dur / arr.length) * wi, duration: dur / arr.length })),
  });
  voiceEntries.push({ mp3: ttsRows[i].mp3, start: cursor });
  cursor += dur + gap;
}
const totalDur = cursor + 0.65;
const fps = 30;
const totalFrames = Math.ceil(totalDur * fps);
console.log(`[doc-2d] timeline ${totalDur.toFixed(2)}s (${totalFrames} frames @ ${fps}fps)`);

const musicWav = path.join(WORK, 'music.wav');
writeSuspenseMusic(musicWav, totalDur);

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await page.goto(`file://${path.join(ROOT, 'src', 'scene.html')}`);
await page.evaluate((payload) => window.initDoc(payload), { title: c.title, subtitle: c.subtitle, beats, photos });

const rawVideo = path.join(WORK, 'video_silent.mp4');
const ff = spawn('ffmpeg', [
  '-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-vcodec', 'mjpeg', '-i', '-',
  '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', rawVideo,
], { stdio: ['pipe', 'inherit', 'inherit'] });

for (let f = 0; f < totalFrames; f++) {
  const t = f / fps;
  const b64 = await page.evaluate((time) => {
    window.renderAt(time);
    return document.getElementById('c').toDataURL('image/jpeg', 0.92).slice(23);
  }, t);
  const buf = Buffer.from(b64, 'base64');
  if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  if (f % 150 === 0 || f === totalFrames - 1) console.log(`[doc-2d] frame ${f + 1}/${totalFrames}`);
}
ff.stdin.end();
await new Promise((res, rej) => ff.on('close', (code) => (code === 0 ? res() : rej(new Error(`ffmpeg exited ${code}`)))));
await browser.close();

const finalMp4 = path.join(OUT, 'museum-doc-2d.mp4');
await muxDocumentary({ video: rawVideo, voiceEntries, musicWav, duration: totalDur, outMp4: finalMp4 });
fs.copyFileSync(path.join(WORK, 'photos', 'credits.md'), path.join(OUT, 'credits.md'));
await run('ffmpeg', ['-y', '-v', 'error', '-i', finalMp4, '-vf', "fps=1/4,scale=320:-1,drawtext=text='%{pts\\:hms}':x=8:y=8:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.7,tile=4x3", '-frames:v', '1', path.join(OUT, 'sheet.jpg')]);
console.log(`[doc-2d] DONE -> ${finalMp4}`);
