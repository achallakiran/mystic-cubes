// Tutorial script: edit captions, timings and step order here. No game code needed.
//
// saying   the tutorial's saying; every word of 3+ letters must have a rule in `words`.
// words    how each word is placed on the 5x5 cube:
//            flat   left to right on one side face
//            down   top to bottom on one side face
//            slant  diagonal on one side face
//            cross  left to right over one edge onto the next side face
//            wrap3  diagonal, read right to left and rising, over three faces
// seed     change it to get a different (but still fixed) tutorial cube.
// steps    played in order:
//            word  find a word. `first` / `last` are the two captions ({W} = the word).
//                  sweep: true makes the camera follow the word across every face.
//            note  a caption shown for `ms`; `point` aims the finger ('saying:WORD').
//            hint  waits for the hint button (free in the tutorial); the cube turns
//                  to the first letter of the next word.
//            drag  the player drags the cube itself; moves on after `needDeg` degrees
//                  of turning (and after `autoNextMs`, if given; leave it out to wait).
//            dot   'turn' (inner ring) or 'tilt' (outer ring). Moves on after the
//                  player drags `needDeg` degrees, or after `autoNextMs`.
//            end   final caption, then the tutorial closes.
(function (root) {
  var TUTORIAL = {
    saying: 'Find line down slant diagonal',
    words: { FIND: 'flat', LINE: 'flat', DOWN: 'down', SLANT: 'slant', DIAGONAL: 'wrap3' },
    seed: 4242,
    defaults: {
      first: 'Tap the first letter of {W}',
      last: 'Now tap the last letter',
      lastTurn: 'Turn to the last letter, then tap it'
    },
    steps: [
      { type: 'word', word: 'FIND', first: 'Find words. Tap the first letter of FIND' },
      { type: 'note', text: 'Found! It fills the saying', point: 'saying:FIND', ms: 2500 },
      { type: 'note', text: 'Find the next word: LINE', point: 'saying:LINE', ms: 2000 },
      { type: 'word', word: 'LINE' },
      { type: 'word', word: 'DOWN' },
      { type: 'word', word: 'SLANT' },
      { type: 'hint', text: 'Stuck? Tap the hint button' },
      { type: 'word', word: 'DIAGONAL', sweep: true,
        first: 'Words run in any straight line. Tap the first letter of DIAGONAL',
        last: 'Follow it round three faces, then tap the last letter' },
      { type: 'drag', text: 'Drag the cube to rotate it', needDeg: 60 },
      { type: 'dot', dot: 'turn', text: 'Or drag the inner dot to turn', needDeg: 90, autoNextMs: 4000 },
      { type: 'dot', dot: 'tilt', text: 'And the outer dot to tilt', needDeg: 45, autoNextMs: 4000 },
      { type: 'end', text: 'Well done', ms: 900 }
    ]
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = TUTORIAL; else root.MCTutorial = TUTORIAL;
})(typeof window !== 'undefined' ? window : this);
