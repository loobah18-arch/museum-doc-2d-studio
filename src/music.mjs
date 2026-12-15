import fs from 'node:fs';

// Procedural dark documentary suspense score (cello drone, pulsing bass, faint tick).
// 100% original synthesized PCM WAV — zero licensing issues.
export function writeSuspenseMusic(outWav, durationSec = 50, sampleRate = 48000) {
  const nSamples = Math.ceil((durationSec + 1) * sampleRate);
  const pcm = new Int16Array(nSamples);
  const beatDur = 60 / 74; // slow investigative pulse

  for (let i = 0; i < nSamples; i++) {
    const t = i / sampleRate;
    const bar = Math.floor(t / (beatDur * 4)) % 4;
    const rootHz = [65.41, 58.27, 51.91, 61.74][bar]; // C2 -> Bb1 -> Ab1 -> B1 dark minor progression
    const fifthHz = rootHz * 1.498;
    const pad =
      Math.sin(2 * Math.PI * rootHz * t) * 0.24 +
      Math.sin(2 * Math.PI * rootHz * 2 * t) * 0.11 +
      Math.sin(2 * Math.PI * fifthHz * t) * 0.08;
    const lfo = 0.65 + 0.35 * Math.sin(2 * Math.PI * 0.18 * t);

    const bPhase = (t % beatDur) / beatDur;
    const pulse = Math.exp(-bPhase * 7.5) * Math.sin(2 * Math.PI * (rootHz * 2) * t) * 0.16;

    // Quiet clock-like investigative tick every half-beat
    const hPhase = (t % (beatDur * 0.5)) / (beatDur * 0.5);
    const tick = Math.exp(-hPhase * 55) * ((Math.sin(2 * Math.PI * 1800 * t)) * 0.04);

    // Master fade in / fade out
    const envIn = Math.min(1, t / 1.2);
    const envOut = Math.min(1, Math.max(0, (durationSec + 0.5 - t) / 1.8));
    const sample = (pad * lfo + pulse + tick) * envIn * envOut * 0.62;
    pcm[i] = Math.max(-32767, Math.min(32767, Math.round(sample * 32767)));
  }

  const hdr = Buffer.alloc(44);
  hdr.write('RIFF', 0);
  hdr.writeUInt32LE(36 + pcm.byteLength, 4);
  hdr.write('WAVE', 8);
  hdr.write('fmt ', 12);
  hdr.writeUInt32LE(16, 16);
  hdr.writeUInt16LE(1, 20);
  hdr.writeUInt16LE(1, 22);
  hdr.writeUInt32LE(sampleRate, 24);
  hdr.writeUInt32LE(sampleRate * 2, 28);
  hdr.writeUInt16LE(2, 32);
  hdr.writeUInt16LE(16, 34);
  hdr.write('data', 36);
  hdr.writeUInt32LE(pcm.byteLength, 40);
  fs.writeFileSync(outWav, Buffer.concat([hdr, Buffer.from(pcm.buffer)]));
}
