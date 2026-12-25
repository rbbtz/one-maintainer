import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { accounts, headline, read, stranded, summary } from '../src/core.js';
const P = [{ name: 'a', accounts: ['ann'] }, { name: 'b', accounts: ['ann', 'bo'] }, { name: 'c', accounts: ['bo'] }, { name: 'd', accounts: ['ann'] }, { name: 'e', accounts: null }];

test('reads package.json or a plain list', () => {
  assert.deepEqual(read('{"dependencies":{"a":"^1.2.3","b":"latest"}}'), [{ name: 'a', version: '1.2.3' }, { name: 'b', version: null }]);
  assert.deepEqual(read('express, @scope/x\nexpress').map((x) => x.name), ['express', '@scope/x']);
});
test('counts what each account holds alone', () => { const [ann, bo] = accounts(P); assert.deepEqual([ann.account, ann.alone.length, ann.all.length], ['ann', 2, 3]); assert.deepEqual([bo.alone.length, bo.all.length], [1, 2]); });
test('shared packages survive until everyone leaves', () => { assert.deepEqual(stranded(P, new Set(['ann'])), ['a', 'd']); assert.deepEqual(stranded(P, new Set(['ann', 'bo'])), ['a', 'b', 'c', 'd']); });
test('leaves unknown packages out of the count', () => { const s = summary(P); assert.deepEqual([s.total, s.known, s.solo], [5, 4, 3]); assert.equal(headline(s), '3 of 4 packages rest on one account each.'); });
test('the sample adds up', () => {
  const d = JSON.parse(readFileSync(new URL('../data/sample.json', import.meta.url))), s = summary(d.packages);
  assert.equal(s.by.reduce((a, x) => a + x.alone.length, 0), s.solo);
  assert.ok(s.known > 50 && d.survey.known > 950);
});
