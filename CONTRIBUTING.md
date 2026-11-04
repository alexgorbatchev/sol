# Developing Sol

Install Xcode with its command line tools, Bun, just, and CocoaPods. CocoaPods
remains responsible for the native dependencies; use the `pod` executable on
your PATH. See the [CocoaPods setup guide](https://guides.cocoapods.org/using/getting-started.html).

Run project commands through the root justfile:

```sh
just install
just start
```

In another terminal, build and launch the debug app with `just macos`.
Use `just restart` to rebuild it, or `just run` to launch the last debug build.
Both apply the optional `sol.local.json` settings. On macOS 26, `just glass-lab`
launches the last debug build with Glass Lab: a preview window shaped like the
main panel and a window of Liquid Glass controls for it, including private
`NSGlassEffectView` settings. Its Copy values button puts the current settings
on the clipboard as JSON.

`just pods` installs native dependencies while retaining `macos/Podfile.lock`.
`just test` runs the tests, `just typecheck` checks TypeScript, and `just` lists
all available commands. `just build` builds a local Release app and `just dev`
builds and opens it.

## Distribution

Release builds require the project's Apple signing team and Developer ID
certificate, notarization credentials stored with `notarytool store-credentials`,
the Sparkle signing key in Keychain, and authenticated GitHub CLI access to
`alexgorbatchev/sol`.

`just archive` creates a signed archive and exports it under `.tmp/export`.
`just package PROFILE` also notarizes and staples the app, then creates versioned
ZIP and DMG files in `releases/`. PROFILE is the name of your stored notarytool
Keychain profile.

To publish an existing remote version tag whose tracked sources match the
checkout, prepare a release notes file and run:

```sh
just release sol .tmp/release-notes.md
```

This packages the app, generates the signed Sparkle feed with GitHub download
URLs, and publishes the ZIP and DMG to GitHub Releases. Review, commit and push
`releases/appcast.xml` afterwards to distribute the update through Sparkle.

`just bump` runs the existing version script: it increments the patch and build
numbers, stages the entire checkout, commits, pushes, creates a version tag,
and pushes tags. Review the checkout before invoking it.
