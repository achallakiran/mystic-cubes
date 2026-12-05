# Mystic Cubes

A zen 3D cube word-search. Turn the cube (drag it, or use the ring dot and tilt arc), find hidden words along straight and slanted lines that can wrap across edges, and reveal an old saying word by word. Unlocked sayings are saved as cards you can replay.

Play: https://achallakiran.github.io/mystic-cubes/

Plain HTML/JS, no build step. `node tests/test.js` checks the generator.

## iOS app (Capacitor)

```sh
npm ci              # once, after cloning
npm test            # generator and tutorial checks
npm run ios         # copy the game into www/ and sync it into ios/
npm run open:ios    # same, then open Xcode (pick a device, press Run)
```

- The tutorial script (captions, words, steps) is in `js/tutorial.js`; hint rules are `HINTS` in `js/game.js`.
- The ADA Studios intro is `modules/ada-intro/` (add `?nointro` to the URL to skip it).
- Xcode Cloud runs `ios/App/ci_scripts/ci_post_clone.sh` before each build, then uploads to TestFlight.
