#!/bin/sh
# Xcode Cloud runs this right after cloning the repo, before Swift packages are resolved.
# The iOS app needs node_modules (Capacitor's Swift package lives there) and the game copied into www/.
set -e
cd "$CI_PRIMARY_REPOSITORY_PATH"
brew install node
npm ci
npm test
npm run ios
