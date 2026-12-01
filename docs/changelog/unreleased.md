# Unreleased

What is on `main` and not yet in a tagged version. When it ships, this page is
renamed to its version and a new, empty one takes its place — see
[all releases](./index.md).

[Compare against the last release on GitHub](https://github.com/fndvit/VizVit-UI/compare/v0.36.0...main)

## Changed

- **`CrossfadeVideo` downloads one encode, not two.** The component renders a
  desktop and a mobile `<video>` and lets the host's breakpoint classes hide
  one. Both carried their `<source>`s, and a `<video>` under `display: none`
  still downloads — managed playback even called `play()` on both — so every
  device fetched the desktop and the mobile encode of every clip. Now only the
  element the CSS actually displays gets its `<source>`s, its `poster` and its
  `play()`/`pause()` calls. The displayed element is read from the computed
  style on mount and again on `resize`; crossing the breakpoint rebuilds the
  elements, as any source change already did. The server renders both elements
  with no `<source>`, so nothing is fetched before the client has decided.
  Requested in fndvit/natgeo-food-for-tomorrow#351.
- **`srcBase` no longer expands to `desktop.mp4` / `mobile.mp4`.** The standard
  names are now `desktop.webm`, `desktop-safe.mp4` and the matching `mobile.*`.
  The main mp4 sat behind the "safe" one, and a browser that plays mp4 takes
  the first mp4 it is offered, so it was reached only if the safe file failed
  to load. `CrossfadeVideoTrack.mp4` is now optional: pass it through `sources`
  to keep a third `<source>`.

  **Upgrading:** nothing to change in markup. A host that uses `srcBase` can
  delete its `desktop.mp4` / `mobile.mp4` files; one that relied on the third
  `<source>` must now pass it through `sources`.
