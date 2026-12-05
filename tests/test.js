// Run: node tests/test.js  — geometry, generator and content checks.
var assert = require('assert');
var makeGeometry = require('../js/core.js').makeGeometry;
var G = require('../js/gen.js');
var SAYINGS = require('../js/sayings.js').SAYINGS;
var geos = { 4: makeGeometry(4), 5: makeGeometry(5) };

[4, 5].forEach(function (N) {
  var geo = geos[N], bad = 0;
  for (var s = 0; s < geo.cells.length; s++) for (var d = 0; d < 8; d++) {
    var seq = geo.walk(s, geo.DIRS[d], 4 * N);
    if (seq.length < 2) continue;
    var e = seq[seq.length - 1], ok = false;
    for (var d2 = 0; d2 < 8 && !ok; d2++) {
      var back = geo.walk(e, geo.DIRS[d2], seq.length);
      if (back.length === seq.length && back.every(function (c, k) { return c === seq[seq.length - 1 - k]; })) ok = true;
    }
    if (!ok) bad++;
  }
  assert.strictEqual(bad, 0, 'irreversible lines on N=' + N);
  for (var s2 = 0; s2 < geo.cells.length; s2++) for (var d3 = 0; d3 < 4; d3++) assert.strictEqual(geo.walk(s2, geo.DIRS[d3], 99).length, 4 * N);
});
console.log('geometry ok');

var ids = {};
SAYINGS.forEach(function (sy) {
  assert(!ids[sy.id], 'dup id ' + sy.id); ids[sy.id] = 1;
  var tier = G.TIERS[sy.tier - 1], geo = geos[tier.n];
  var a = G.buildCube(sy, geo, tier), b = G.buildCube(sy, geo, tier);
  assert(a, 'generation failed ' + sy.id);
  assert.strictEqual(a.letters, b.letters, 'not deterministic ' + sy.id);
  assert.strictEqual(a.letters.length, geo.cells.length);
  a.words.forEach(function (w) {
    var seq = a.place[w];
    assert(seq && seq.length === w.length, 'missing ' + w);
    assert.strictEqual(seq.map(function (c) { return a.letters[c]; }).join(''), w, 'letters mismatch ' + w);
    assert(w.length <= 4 * tier.n - 1);
  });
  var diag = 0, cross = 0;
  a.words.forEach(function (w) { if (geo.crosses(a.place[w])) cross++; });
  console.log(sy.id, 'tier', sy.tier, 'words', a.words.length, 'cross', cross, 'attempt', a.attempt);
});
var TUT = require('../js/tutorial.js');
var g5 = geos[5], t = G.buildTutorial(g5, TUT), t2 = G.buildTutorial(g5, TUT);
assert(t, 'tutorial failed');
assert.strictEqual(t.letters, t2.letters, 'tutorial not deterministic');
var rules = G.tutRules(g5), used = {};
t.words.forEach(function (w) {
  var seq = t.place[w], rule = TUT.words[w];
  assert(rule, 'no rule for ' + w);
  assert.strictEqual(seq.map(function (c) { return t.letters[c]; }).join(''), w, 'letters mismatch ' + w);
  var walk = null;
  for (var d = 0; d < 8 && !walk; d++) { var s2 = g5.walk(seq[0], g5.DIRS[d], seq.length); if (s2.join() === seq.join()) walk = { seq: seq, diag: d >= 4, cross: g5.crosses(seq) }; }
  assert(walk && rules[rule](walk), w + ' breaks rule ' + rule);
  seq.forEach(function (c) { assert(!used[c], 'tutorial words overlap at ' + w); used[c] = 1; });
});
assert.strictEqual(G.faceCount(g5, t.place.DIAGONAL), 3, 'DIAGONAL must span 3 faces');
TUT.steps.forEach(function (s) {
  assert(['word', 'note', 'hint', 'drag', 'dot', 'end'].indexOf(s.type) >= 0, 'unknown step ' + s.type);
  if (s.type === 'word') assert(t.place[s.word], 'step word not in saying: ' + s.word);
  if (s.type === 'note' && s.point) assert(t.place[s.point.split(':')[1].toUpperCase()], 'note points at unknown word ' + s.point);
});
t.words.forEach(function (w) { assert(TUT.steps.some(function (s) { return s.type === 'word' && s.word === w; }), 'no step for ' + w); });
console.log('tutorial ok attempt', t.attempt, 'sayings', SAYINGS.length);
