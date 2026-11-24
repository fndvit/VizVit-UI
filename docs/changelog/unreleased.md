# Unreleased

What is on `main` and not yet in a tagged version. When it ships, this page is
renamed to its version and a new, empty one takes its place — see
[all releases](./index.md).

[Compare against the last release on GitHub](https://github.com/fndvit/VizVit-UI/compare/v0.35.2...main)

## Added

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
    `string | null` until the shape tuple it names is exported.
- **`PictureData { url, href, label }`** — the picture a collage takes, under
  a name that is not an area's. `TimelineAreaImage` stays, as an alias of it.
