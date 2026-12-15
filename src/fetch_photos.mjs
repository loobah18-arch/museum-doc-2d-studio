import fs from 'node:fs';
import path from 'node:path';

const ALLOWED_LICENSE_RE = /public domain|cc0|cc[- ]by/i;

export function isAllowedLicense(lic = '') {
  return ALLOWED_LICENSE_RE.test(String(lic || ''));
}

export async function fetchCasePhotos(photos = [], outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  const results = {};
  const credits = ['# Image Credits', ''];

  for (const spec of photos) {
    const dest = path.join(outDir, `${spec.id}.jpg`);
    try {
      const apiUrl = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({
        action: 'query',
        format: 'json',
        titles: spec.file,
        prop: 'imageinfo',
        iiprop: 'url|extmetadata|mime',
        iiurlwidth: '1280',
      });
      const res = await fetch(apiUrl, {
        headers: { 'User-Agent': 'MuseumDocStudio/1.0 (educational documentary pipeline)' },
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const page = Object.values(data?.query?.pages || {})[0];
      const info = page?.imageinfo?.[0];
      const lic = info?.extmetadata?.LicenseShortName?.value || '';
      if (!info || !isAllowedLicense(lic)) {
        throw new Error(`Disallowed or missing license: ${lic || 'none'}`);
      }
      const imgUrl = info.thumburl || info.url;
      const imgRes = await fetch(imgUrl, {
        headers: { 'User-Agent': 'MuseumDocStudio/1.0' },
        signal: AbortSignal.timeout(25000),
      });
      if (!imgRes.ok) throw new Error(`image HTTP ${imgRes.status}`);
      const buf = Buffer.from(await imgRes.arrayBuffer());
      fs.writeFileSync(dest, buf);
      results[spec.id] = { path: dest, caption: spec.caption, license: lic, dataUrl: `data:image/jpeg;base64,${buf.toString('base64')}` };
      credits.push(`- **${spec.caption}** — ${spec.file} (${lic})`);
      console.log(`[photos] OK ${spec.id} (${Math.round(buf.length / 1024)} KB, ${lic})`);
    } catch (e) {
      console.warn(`[photos] skip ${spec.id}: ${e.message}`);
    }
  }
  fs.writeFileSync(path.join(outDir, 'credits.md'), credits.join('\n') + '\n');
  return results;
}
