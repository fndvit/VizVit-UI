# Unreleased

What is on `main` and not yet in a tagged version. When it ships, this page is
renamed to its version and a new, empty one takes its place — see
[all releases](./index.md).

[Compare against the last release on GitHub](https://github.com/fndvit/VizVit-UI/compare/v0.35.2...main)

## Added

- **`ContactPage`** (`./content`) — the contact form's own page: heading,
  intro and `ContactForm`, from the `contact_heading` / `contact_intro`
  blocks of the `get-involved` page. The site serves it at
  `/get-involved/contact`.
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
- **Two page formats on the contract, data only** (`./content`, `./contract`)
  — the declarations a host's repository and a CMS's editors bind to, ahead
  of the components that render them:
  - **Page media** — `PAGE_MEDIA_KEYS` (the picture slots each page has:
    `who-we-are: ['collaborators']`, `get-involved: ['gallery']`) with
    `MediaPageId`, `MediaKey<P>` and `PageMedia<P>`: every declared slot
    answers a `PictureData[]`, empty when nobody has filled it.
  - **Page items** — `PAGE_ITEM_SECTIONS` (the lists each page has:
    `transparency: ['mission', 'actions']`, `get-involved: ['services',
'actions']`) with `ItemPageId`, `ItemSection<P>` and `PageItemData { id,
draft?, label, marker, title, body, highlight, href }`. `marker` is a
    `ShapeMarkerName | null`.
- **`PictureData { url, href, label }`** — the picture a collage takes, under
  a name that is not an area's. `TimelineAreaImage` stays, as an alias of it.
- **`FeatureList` and `FeatureItem`** (`./content`) — a page's list of small
  blocks, from `PageItemData[]`, in three drawings: `marker` (a `ShapeMarker`
  beside title, paragraph and highlighted line), `rail` (the row's label down
  the edge of a `LabelledBlock`) and `links` (each row one `ArrowLink`);
  `scatter` lays the list off the grid. Editable like every list:
  `PageItemEditMap` (label, title, body, highlight inline; marker, href and
  status in the panel) through `editFor`, add slot and removes through
  `collection`.

## Changed

- **`GetInvolvedPage` is recomposed to the redesign, and its props change**
  (a coordinated break for both hosts). It takes `content`, `items`
  (`{ services, actions }`, the page's `page_items` by section), `media`
  (`PageMedia<'get-involved'>`) and `jobs` — and no `form`: the contact form
  moved to `ContactPage`. It renders the services as a `FeatureList` rail
  laid off the grid, the gallery as an `ImageCollage`, «Love what we do?»
  with the actions as links, the page's `PageDecor`, and the careers band
  only while there is an opening (an editor always gets it, for its add
  slot). The page's `h1` is `services_heading`. `GetInvolvedPageEdit` gains
  `itemFor`, `services` and `actions`.
- **`PAGE_COPY_KEYS['get-involved']`** is now `services_heading`,
  `services_intro`, `support_heading`, `support_body`, `careers_heading`,
  `careers_intro`, `contact_heading`, `contact_intro`. Retired: the five
  `reason_*` keys, `funding_heading`, `funding_body` — a host deletes those
  `page_content` rows and adds the four new ones.
- **`EditableEntity` gains `'page_items'`.** A host with an exhaustive map
  over the union (the CMS's editable-fields whitelist) must add the member.
- **`PageItemData.marker`** is `ShapeMarkerName | null`.
- **`TileMosaic`** draws its tiles from `components/ui/tile-shapes.ts`, the
  geometry it now shares with `ShapeMarker`. Its markup is unchanged.

## Removed

- **`GET_INVOLVED_REASON_KEYS`** (from `./content` and `./contract`): the
  reasons are gone; the services that replace them are `page_items` rows.
