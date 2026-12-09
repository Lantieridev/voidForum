import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

test('frontend entry files exist and are non-empty', () => {
  assert.equal(existsSync(new URL('../index.html', import.meta.url)), true);
  assert.equal(existsSync(new URL('../src/app.js', import.meta.url)), true);
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<html/i);
});
