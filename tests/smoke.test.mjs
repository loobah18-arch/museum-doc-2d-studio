import test from 'node:test';
import assert from 'node:assert/strict';
import { pickCase } from '../src/script_data.mjs';
import { isAllowedLicense } from '../src/fetch_photos.mjs';

test('script beats are factual, concise, and have zero AI cliches', () => {
  const c = pickCase('1990 Midnight Museum Heist');
  assert.ok(c.beats.length >= 8);
  assert.ok(c.photos.length >= 4);
  for (const b of c.beats) {
    assert.ok(b.line.split(/\s+/).length <= 16, `too long: ${b.line}`);
    assert.doesNotMatch(b.line, /heart pounding|shadows swallowing|tapestry|delve|crucial/i);
  }
});

test('photo license guard strictly allows PD/CC0/CC-BY', () => {
  assert.equal(isAllowedLicense('Public domain'), true);
  assert.equal(isAllowedLicense('CC0'), true);
  assert.equal(isAllowedLicense('CC BY 4.0'), true);
  assert.equal(isAllowedLicense('All rights reserved'), false);
});
