export PATH := justfile_directory() / "node_modules/.bin" + ":" + env("PATH")

debug_bundle_id := "com.alexgorbatchev.sol.debug"
release_bundle_id := "com.alexgorbatchev.sol"
upstream_bundle_id := "com.ospfranco.sol"

default:
    @just --list

# Start the Metro bundler
start:
    react-native start

# Build and launch the debug app (skips Sentry source map and dSYM uploads)
macos:
    SENTRY_DISABLE_AUTO_UPLOAD=true react-native run-macos --scheme debug

# Replace any running Sol with the last-built debug app, applying sol.local.json
run: quit apply-local-settings
    curl -sf http://localhost:8081/status > /dev/null || { echo "Metro is not running; start it with: just start" >&2; exit 1; }
    open -b {{ debug_bundle_id }}

# Replace any running Sol with a freshly built debug app, applying sol.local.json
restart: quit apply-local-settings macos

# Quit every running Sol build (debug, fork release, upstream) and wait for it to exit
quit:
    #!/usr/bin/env bash
    set -euo pipefail
    for bundle_id in {{ debug_bundle_id }} {{ release_bundle_id }} {{ upstream_bundle_id }}; do
        [[ -z "$(lsappinfo find bundleid="$bundle_id")" ]] && continue
        echo "Quitting $bundle_id"
        osascript -e "tell application id \"$bundle_id\" to quit"
        for _ in {1..50}; do
            [[ -z "$(lsappinfo find bundleid="$bundle_id")" ]] && continue 2
            sleep 0.1
        done
        echo "$bundle_id did not quit within 5s" >&2
        exit 1
    done

# Merge sol.local.json into ~/.config/sol/config.json (run while Sol is not running)
apply-local-settings:
    bun scripts/apply-local-settings.js

# Bump the patch version, tag and push
bump:
    ./scripts/bump-version.sh

# Reset Calendar and Accessibility permissions for the release app
permissions-reset:
    tccutil reset Calendar {{ release_bundle_id }}
    tccutil reset Accessibility {{ release_bundle_id }}

# Build the release app via fastlane and open the installed copy
dev:
    bundle exec fastlane dev
    rm -rf releases/Sol.app
    open /Applications/Sol.app

# Build, sign, notarize and publish a release
release:
    bundle exec fastlane release

# Align React Native dependency versions
fix-dependencies:
    rnx-align-deps --write

# Reinstall CocoaPods and resolve Swift packages
[working-directory('macos')]
pods:
    rm -rf Podfile.lock
    bundle exec pod install
    xcodebuild -resolvePackageDependencies -workspace sol.xcworkspace -scheme debug

# Typecheck the TypeScript sources
typecheck:
    tsc --noEmit

# Run the Bun test suite
test:
    bun test src scripts

# Show a Sol toast through the sol:// URL scheme
toast text variant="none" timeout="4" bundle_id=debug_bundle_id:
    open -g -b {{ bundle_id }} "sol://toast?text={{ encode_uri_component(text) }}&variant={{ encode_uri_component(variant) }}&timeout={{ encode_uri_component(timeout) }}"

# Send a sequence of Sol toasts covering each variant and back-to-back replacement
test-notification bundle_id=debug_bundle_id:
    {{ just_executable() }} toast "Success toast with a long message to check that everything fits 🍞" success 3 {{ bundle_id }}
    sleep 4
    {{ just_executable() }} toast "Error toast with a long message to check that everything fits 🍞" error 3 {{ bundle_id }}
    sleep 4
    {{ just_executable() }} toast "Neutral toast" none 3 {{ bundle_id }}
    sleep 4
    {{ just_executable() }} toast "First of two back-to-back toasts (5s timeout)" success 5 {{ bundle_id }}
    sleep 1
    {{ just_executable() }} toast "Second toast replaces the first (5s timeout)" error 5 {{ bundle_id }}
