import assert from 'node:assert/strict';
import test from 'node:test';
import { formatActivityDate, parseActivityId, serializeActivity, validateActivity } from '../lib/activity.ts';

const input = { title: 'Kegiatan', description: 'Deskripsi', image: '/logo.png', date: '2026-12-27' };
test('accepts a valid activity and serializes its date without a timezone shift', () => {
  const parsed = validateActivity(input);
  assert.equal(parsed.success, true);
  assert.equal(serializeActivity({ id: 1, ...parsed.data }).date, input.date);
  assert.equal(formatActivityDate(input.date), '27 Desember 2026');
});
test('rejects invalid fields and unsafe images', () => {
  for (const changed of [{ date: '2026-02-30' }, { date: '' }, { title: ' ' }, { description: '' }, { image: 'javascript:alert(1)' }, { image: '//example.com' }]) {
    assert.equal(validateActivity({ ...input, ...changed }).success, false);
  }
  assert.equal(validateActivity({ ...input, image: 'https://example.com/image.png' }).success, true);
});
test('accepts leap day and rejects non-leap day', () => {
  assert.equal(validateActivity({ ...input, date: '2024-02-29' }).success, true);
  assert.equal(validateActivity({ ...input, date: '2025-02-29' }).success, false);
});
test('validates an integer id', () => {
  for (const invalid of ['0','-1','1.5','foo','2147483648','']) assert.equal(parseActivityId(invalid), null);
  assert.equal(parseActivityId('12'),12);
});
