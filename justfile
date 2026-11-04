export PATH := justfile_directory() / "node_modules/.bin" + ":" + env("PATH")

debug_bundle_id := "com.alexgorbatchev.sol.debug"
release_bundle_id := "com.alexgorbatchev.sol"
upstream_bundle_id := "com.ospfranco.sol"

default:
    @just --list

# Install JavaScript and native dependencies
install:
    bun install --frozen-lockfile
    {{ just_executable() }} pods

# Start the Metro bundler
start:
    react-native start

# Build and launch the debug app (skips Sentry source map and dSYM uploads)
macos:
    SENTRY_DISABLE_AUTO_UPLOAD=true react-native run-macos --scheme debug

# Replace any running Sol with the last-built debug app, applying sol.local.json
run: quit apply-local-settings _open-debug

# Like run, with the Glass Lab controls for trying Liquid Glass on the panel (macOS 26+)
glass-lab: quit apply-local-settings (_open-debug "--env SOL_GLASS_LAB=1")

[private]
_open-debug open_args="":
    curl -sf http://localhost:8081/status > /dev/null || { echo "Metro is not running; start it with: just start" >&2; exit 1; }
    open -b {{ debug_bundle_id }} {{ open_args }}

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

# Build a local release app
build:
    SENTRY_DISABLE_AUTO_UPLOAD=true xcodebuild -workspace macos/sol.xcworkspace -scheme release -configuration Release -derivedDataPath .tmp/DerivedData build

# Build and launch the local release app
dev: build
    open .tmp/DerivedData/Build/Products/Release/sol.app

# Archive and export a Developer ID signed release
archive:
    mkdir -p .tmp
    xcodebuild -workspace macos/sol.xcworkspace -scheme release -configuration Release -archivePath .tmp/sol.xcarchive clean archive
    xcodebuild -exportArchive -archivePath .tmp/sol.xcarchive -exportPath .tmp/export -exportOptionsPlist macos/ExportOptions.plist

# Notarize, staple and package a release using stored notarytool credentials
package $profile: archive
    #!/usr/bin/env bash
    set -euo pipefail
    version=$(/usr/libexec/PlistBuddy -c 'Print CFBundleShortVersionString' .tmp/export/sol.app/Contents/Info.plist)
    mkdir -p releases .tmp/dmg
    ditto -c -k --sequesterRsrc --keepParent .tmp/export/sol.app .tmp/notarize.zip
    xcrun notarytool submit .tmp/notarize.zip --keychain-profile "$profile" --wait
    xcrun stapler staple .tmp/export/sol.app
    xcrun stapler validate .tmp/export/sol.app
    ditto -c -k --sequesterRsrc --keepParent .tmp/export/sol.app "releases/$version.zip"
    rm -rf .tmp/dmg/sol.app
    ditto .tmp/export/sol.app .tmp/dmg/sol.app
    ln -sfn /Applications .tmp/dmg/Applications
    hdiutil create -ov -volname Sol -srcfolder .tmp/dmg -fs APFS -format ULFO "releases/$version.dmg"

# Publish packaged assets for an existing remote tag; update the local Sparkle feed
release $profile $notes:
    #!/usr/bin/env bash
    set -euo pipefail
    test -s "$notes"
    version=$(/usr/libexec/PlistBuddy -c 'Print CFBundleShortVersionString' macos/sol-macOS/Info.plist)
    gh auth status
    test -n "$(git ls-remote --tags origin "refs/tags/$version")"
    git diff --quiet "$version" -- . ':!releases'
    "{{ just_executable() }}" package "$profile"
    rm -rf .tmp/appcast
    mkdir -p .tmp/appcast
    cp "releases/$version.zip" .tmp/appcast/
    cp "$notes" ".tmp/appcast/$version.md"
    if test -f releases/appcast.xml; then cp releases/appcast.xml .tmp/appcast/; fi
    macos/Pods/Sparkle/bin/generate_appcast --maximum-deltas 0 --embed-release-notes --download-url-prefix "https://github.com/alexgorbatchev/sol/releases/download/$version/" .tmp/appcast
    gh release create "$version" "releases/$version.zip" "releases/$version.dmg" --repo alexgorbatchev/sol --verify-tag --title "$version" --notes-file "$notes"
    cp .tmp/appcast/appcast.xml releases/appcast.xml
    echo 'Release published. Review, commit and push releases/appcast.xml to distribute the Sparkle update.'

# Align React Native dependency versions
fix-dependencies:
    rnx-align-deps --write

# Install locked CocoaPods dependencies and resolve Swift packages
[working-directory('macos')]
pods:
    pod install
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
test-notifications bundle_id=debug_bundle_id:
    {{ just_executable() }} toast "Success toast with a long message to check that everything fits 🍞" success 3 {{ bundle_id }}
    sleep 4
    {{ just_executable() }} toast "Error toast with a long message to check that everything fits 🍞" error 3 {{ bundle_id }}
    sleep 4
    {{ just_executable() }} toast "Neutral toast" none 3 {{ bundle_id }}
    sleep 4
    {{ just_executable() }} toast "First of two back-to-back toasts (5s timeout)" success 5 {{ bundle_id }}
    sleep 1
    {{ just_executable() }} toast "Second toast replaces the first (5s timeout)" error 5 {{ bundle_id }}
