// Run with: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../contrast.js');

test('parseHex handles short, long and invalid input', () => {
  assert.deepEqual(C.parseHex('#fff'), { r: 255, g: 255, b: 255 });
  assert.deepEqual(C.parseHex('1a2B3c'), { r: 26, g: 43, b: 60 });
  assert.equal(C.parseHex('#ggg'), null);
  assert.equal(C.parseHex('#12345'), null);
  assert.equal(C.parseHex(42), null);
});

test('toHex round-trips and clamps', () => {
  assert.equal(C.toHex({ r: 26, g: 43, b: 60 }), '#1a2b3c');
  assert.equal(C.toHex({ r: 300, g: -5, b: 127.6 }), '#ff0080');
});

test('black on white is 21:1, same colour is 1:1', () => {
  const black = C.parseHex('#000');
  const white = C.parseHex('#fff');
  assert.equal(C.ratio(black, white), 21);
  assert.equal(C.ratio(white, black), 21);
  assert.equal(C.ratio(white, white), 1);
});

test('known reference ratio: #777 on white is about 4.48', () => {
  const r = C.ratio(C.parseHex('#777777'), C.parseHex('#ffffff'));
  assert.ok(Math.abs(r - 4.48) < 0.01, `got ${r}`);
});

test('grade thresholds', () => {
  assert.deepEqual(C.grade(4.5), { aaNormal: true, aaLarge: true, aaaNormal: false, aaaLarge: true, uiComponents: true });
  assert.deepEqual(C.grade(2.9), { aaNormal: false, aaLarge: false, aaaNormal: false, aaaLarge: false, uiComponents: false });
  assert.equal(C.grade(7).aaaNormal, true);
});

test('suggest reaches the target and leaves passing colours alone', () => {
  const bg = C.parseHex('#ffffff');
  const fg = C.parseHex('#999999');
  const s = C.suggest(fg, bg, 4.5);
  assert.ok(C.ratio(s, bg) >= 4.5);
  assert.ok(C.luminance(s) < C.luminance(fg), 'should darken on a white background');
  const ok = C.parseHex('#222222');
  assert.deepEqual(C.suggest(ok, bg, 4.5), ok);
});

test('suggest lightens on dark backgrounds', () => {
  const bg = C.parseHex('#101418');
  const fg = C.parseHex('#3a4a5a');
  const s = C.suggest(fg, bg, 7);
  assert.ok(C.ratio(s, bg) >= 7);
  assert.ok(C.luminance(s) > C.luminance(fg));
});

test('suggest returns null when the target is impossible', () => {
  const grey = C.parseHex('#777777');
  assert.equal(C.suggest(grey, grey, 21), null);
});
