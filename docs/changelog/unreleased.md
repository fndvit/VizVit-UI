# Unreleased

What is on `main` and not yet in a tagged version. When it ships, this page is
renamed to its version and a new, empty one takes its place — see
[all releases](./index.md).

[Compare against the last release on GitHub](https://github.com/fndvit/VizVit-UI/compare/v0.35.2...main)

## Added

- **Seven primitives for the site's redesign** (`./primitives`), none of them
  content, so none needs a CMS format:
  - **`VerticalLabel`** — a short label set on its side, upper-case by
    default, optionally a link with a drawn arrow.
  - **`LabelledBlock`** — a `VerticalLabel`, a rule and a slot; `side` and
    `tone` (navy, magenta, teal).
  - **`ShapeMarker`** — one mosaic tile as an icon, by a name from
    `SHAPE_MARKERS` (`<shape>-<tone>`).
  - **`Scatter`** — a list laid off the grid from a named preset
    (`SCATTER_PRESETS`), index-driven, one column on a narrow screen.
  - **`StickySectionTitle`** — a section heading whose words stay pinned on
    their side at the left edge while the section is on screen.
  - **`SegmentedToggle`** — a pill of options with radio-group semantics.
  - **`PageDecor`** — a page's margin clusters of `TileMosaic` tiles, from a
    named preset (`PAGE_DECOR_PRESETS`).
- **The marker vocabulary** on `./content` and `./contract`:
  `SHAPE_MARKERS`, `MARKER_SHAPES`, `MARKER_TONES`, `isShapeMarker`,
  `shapeMarkerParts` and the `ShapeMarkerName` type — what a row stores in a
  `marker` column, for a host's enum and CHECK constraint.
- **Tokens** `--color-teal` (`#007a8f`), `--text-xs` (`0.75rem`),
  `--vit-marker-size` (`1.5rem`) and `--vit-decor-tile` (`4.5rem`). A host
  that spells the token contract itself (vit-brain's `app.css`) must add
  them.

## Changed

- **`TileMosaic`** draws its tiles from `components/ui/tile-shapes.ts`, the
  geometry it now shares with `ShapeMarker`. Its markup is unchanged.
