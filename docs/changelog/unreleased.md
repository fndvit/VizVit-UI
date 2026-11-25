# Unreleased

What is on `main` and not yet in a tagged version. When it ships, this page is
renamed to its version and a new, empty one takes its place — see
[all releases](./index.md).

[Compare against the last release on GitHub](https://github.com/fndvit/VizVit-UI/compare/v0.35.2...main)

## Added

- **A project's story as blocks** (`./content` and `./contract`):
  `STORY_BLOCK_TYPES` (`text`, `figure`), `STORY_FIGURE_LAYOUTS` (`left`,
  `right`, `pair`, `wide`), `STORY_FIGURE_PICTURES`, the `StoryBlock` types,
  and the one reading of the list — `renderStory(story, body)` (blocks that
  would draw nothing are left out with their neighbours' stored indexes
  intact; a story-less project's body reads as one text block, addressed as
  `BODY_FALLBACK`), `hasStory(story, body)` and `isEmptyStoryBlock`.
- **`StoryBody`** (`./content`) — the story drawn: text through `RichText`,
  figures as one or two pictures with a caption, placed by their layout.
- **`PagePreview`** (`./content`) — the live page a story is about, as a tall
  screenshot that stays in view and opens it; the address as a small card
  when there is no screenshot.
- **`ProjectArticleEdit`** and **`StoryBlockEdit`**: `ArticleEdit` plus
  `storyFor(index)`, which answers a text block's `text` and a figure's
  `caption` by the block's stored index.
- **Two required wording keys**: `projects_storyKicker` («Entre bastidors»)
  and `projects_backToWhatWeDo` («Torna a **Què fem**»). A host adds both to
  its catalog.
- **`DocumentList`** (`./content`) — /transparency's financial reports: the
  website's `documents` as one labelled column per category, with
  `DocumentEditMap` and a per-category add slot. **`DOCUMENT_CATEGORIES`**
  (agreement, grant, contract), `DocumentCategory` and `DocumentData` are on
  `./content` and `./contract`; `documentCategoryLabel` and `documentGroups`
  on `./content`.
- **`AreaList`** (`./content`) — the `timeline_areas` rows as a row of small
  blocks with a shape, for /transparency. The shape is derived from the
  area's category: `areaMarker(area)`, `AREA_DEFAULT_MARKER`.
- **Four new REQUIRED `UiMessages` keys**: `nav_transparency`,
  `document_category_agreement`, `document_category_grant`,
  `document_category_contract`. ⚠ `messages` is all-or-nothing: a host's
  catalog must carry them.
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
    `transparency: ['mission', 'statutes', 'reports']` — «Read statutes» and
    «GitHub repository» close two different bands, so each band owns its
    links — and `get-involved: ['services', 'actions']`) with `ItemPageId`, `ItemSection<P>` and `PageItemData { id,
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
- **/what-we-do to the design** (`./content`): `ProjectShowcase` (the latest
  project, large), `ProjectFeature` (a collaboration as a collage beside its
  words, `align` alternating) and `ProjectTile` (a passion project's cover
  with its title on its side or as a caption, and its two destinations under
  the pointer or the focus). `WhatWeDoPage` composes them, pins the
  collaborations' title beside its band (`StickySectionTitle`) and draws the
  page's margin décor.
- **`projectGroups`, `WHAT_WE_DO_SHOWN`, `PROJECT_SEE_ALL_HREF`** on
  `./content` and `./contract`: the page's three groups from one newest-first
  list (the newest is the showcase and is listed nowhere else), how many of
  each kind it lists (2 collaborations, 4 passion projects), and where «See
  all» leads (`/timeline?kind=…`).
- **`ProjectEditMap.partner`** — the «Collaboration with …» line, inline.
- **The /timeline page** (`./content`) — the foundation's history on a
  vertical rail:
  - **`TimelinePage`** — the page module: `content: PageCopy<'timeline'>`,
    `milestones`, `query: { kind, category, format }` (server-parsed),
    `replaceUrl(path)`, `edit?: TimelinePageEdit` (`copy`, `milestoneFor`,
    `milestones`). A chip per kind, the Expanded / Short switch
    (`SegmentedToggle`), the rail and the year scrubber. An area link's
    `?category=` shows as a pressed chip that clears it.
  - **`TimelineRail`** — the rail: newest first, a band per year, entries on
    alternating sides, one column when narrow; `format`, `editFor`,
    `collection`. The years unfold as the reader scrolls (every year open in
    the server's document and under reduced motion); an anchor, the scrubber
    or keyboard focus opens a folded year at once (`timelinereveal`);
    `open="all"` never folds.
  - **`TimelineEntry`** — one entry (`timelineEntryId(id)`): date at its
    precision · place, the title in its kind's colour, a `ShapeMarker` for its
    area above the rail's line and its own connector, and in `expanded` an
    `EntryCollage`, with the text and the links shown on hover, focus or tap
    without moving anything: the collage gives up the room, animated.
  - **`EntryCollage`** — an entry's pictures as an irregular collage of up to
    four square-cornered prints, the arrangement drawn from the entry's id
    (`entryCollage`); it fills and follows the box it is given.
  - **`YearScrubber`** — the rail's years as links and a dot per entry, in
    runs of consecutive months (`timelineDotGroups`, `ScrubberYear`,
    `ScrubberDot`); a dot takes the reader to its entry — the year opens, a
    smooth scroll, focus, a brief highlight — and the current one is marked.
- **Timeline vocabulary and URL contract** on `./content` and `./contract`:
  `MILESTONE_KINDS` (`collaboration`, `passion`, `appearance`),
  `DATE_PRECISIONS` (`day`, `month`, `year`), the types `MilestoneKind`,
  `DatePrecision`, `MilestoneProjectLink`; `TIMELINE_PATH`,
  `TIMELINE_PARAMS`, `TIMELINE_FORMATS`, `TIMELINE_DEFAULT_FORMAT`,
  `timelineHref(filters, base?)`, `TimelineFilters`, `TimelineFormat`.
- **`MilestoneData`** gains four OPTIONAL fields the rail reads: `kind`,
  `location`, `datePrecision`, `project` (`{ id, title, externalUrl,
storyPath }`, resolved by the host). `MilestoneEditMap` gains `location`
  (inline) and `kind`, `datePrecision`, `project` (panel rows).
- **Helpers** on `./content`: `MILESTONE_KIND_COLOR`,
  `MILESTONE_CATEGORY_MARKER`, `milestoneKindLabel`, `matchesTimelineFilter`,
  `timelineYears`, `timelineYearId`, `formatDateAt(iso, precision, locale)`.
- **`TeamPortrait`** (`./content`) — a team member as a cut-out photo on a
  mosaic tile with name, role and bio beside it, and the row's quote in a
  speech bubble on hover and on keyboard focus; `variant="board"` is
  greyscale with no tile and no role. `TeamMemberData` gains the optional
  `quote` and `tile` (a `ShapeMarkerName`), and `TeamMemberEditMap` gains
  `quote` (inline) and `tile` (a panel select).
- **`TeamFigureField`** takes `as="portrait"` — a `TeamPortrait` at each
  stored place, same canvas and handles — and `shapes={false}`.
- **Wording key `collaborators_in`** («a» / «in» / «en»): the word between a
  collaborator and what they collaborated in. Token
  `--vit-portrait-text-width` (`11rem`).

## Changed

- **The home timeline is one rail with one area open** (`TimelineAreas`,
  `TimelineArea`) — the changed home design. Every area is a node on a
  single rail (its tile of the mosaic, the line behind it); on the stage
  exactly one is open and the others are closed to a line each, stacked
  before and after it in order, and a step folds one away and unfolds the
  next on one clock. The whole-card slide, the pull's lean, the nodes that
  followed their headings and the scroll-linked reveal are gone
  (`railPlaces`, `areaReveal` removed; `areaRows`, `openArea` added in
  `rail-flow.ts`). **`motion="scroll"` now keeps the stage** — stepped by the
  page's own scroll instead of the wheel — where it used to mean the stacked
  flow everywhere; the stacked flow is what a narrow screen, reduced motion,
  no JavaScript and an editing host get, with every area open. `TimelineArea`
  lost `next` / `prev` and gained `node` / `row`; its name is the large light
  line and its text the small one.
- **A marker's magenta is the mosaic's deep one** (`ShapeMarker`:
  `--color-wine`, was the mark's pink) — on every page that draws one.
- **The lab's tile is the magenta square and education's the cream disc**
  (`MILESTONE_CATEGORY_MARKER`, the two swapped): the home design names them;
  the timeline's rail and Transparency's areas follow.
- `ImageCollage`'s pictures are square-cornered.

- **`StickySectionTitle`: the heading's own words travel to the rail — as a
  ribbon.** It faded in a second, separate label; now the title pours round
  a corner and down the left rail letter after letter along one curved road,
  each letter taking the rail's small bold type as it rounds the bend, and
  pins at the left edge. It follows the scroll with inertia (it glides and
  settles exactly where the scroll left it) and is undone by scrolling back.
  Once a letter stands upright on the rail it does not move sideways again,
  and nothing else stands there (the mosaic beside it in the design is the
  page's décor). Sections under one `setSectionRailGroup()` hand the rail
  over: the pinned label slides away up the rail before the next title
  lands. New prop `still` (an editing host); the heading now starts at the
  section's left edge, the label pins lower (`--vit-splash-offset` +
  `--space-6` + `--space-2`), and the `.rail`/`.pinned` label elements are
  gone (`.traveller` holds the second drawing, built letter by letter by the
  group; `data-label` names it).
- **`WhatWeDoPage`: «Our passion projects» has the travelling title too**,
  on one rail with the collaborations; the page's pictures are
  square-cornered and its band titles are the large light line of the
  design. A collaboration's «To the behind the scenes» link stands under its
  pictures, and the page's arrow links are the design's small line.

- **`ProjectPage` is recomposed to the redesign** («Behind the scenes»), a
  coordinated break for both hosts: `ProjectArticleData` gains a REQUIRED
  `story: StoryBlock[]` (empty for a project whose page is still its body).
  The page is the way back set on its side up the left edge, the kicker, the
  title, the excerpt, `StoryBody`, the share row and a sticky `PagePreview`.
  It no longer draws the date or the cover as a hero, and the back link reads
  `projects_backToWhatWeDo` (it was `back_label`, which `WeeklyPage` keeps).
  Its `edit` prop is `ProjectArticleEdit`.
- **⚠ `TransparencyPage` is recomposed and no longer shows the milestone
  history** (that is `TimelinePage`). It takes `content`, `items: { mission,
statutes, reports }`, `areas` and `documents`; its `milestones`, `query` and
  `replaceUrl` props are gone, and `TransparencyPageEdit` loses
  `milestoneFor` / `milestones` for `itemFor`, `areaFor`, `documentFor` and
  their collections. Its document title is `nav_transparency`.
- **⚠ `PAGE_COPY_KEYS.transparency`** is `mission_heading`, `mission_intro`,
  `areas_intro`, `statutes_heading`, `statutes_body`, `reports_heading`,
  `reports_intro` (it was `heading`, `intro`).
- **⚠ `EditableEntity` gains `'documents'`** — a coordinated break for a host
  with an exhaustive map over it.
- **`PAGE_COPY_KEYS` gains the page `timeline`** (`['heading']`). ⚠ A host
  with a map over `PageId` — the site's seed, the CMS's page labels and copy
  formats — must add it.
- **Nine new REQUIRED `UiMessages` keys**: `milestone_kind_collaboration`,
  `milestone_kind_passion`, `milestone_kind_appearance`,
  `timeline_formatLabel`, `timeline_formatExpanded`, `timeline_formatShort`,
  `timeline_yearsLabel`, `timeline_goToProject({ project })`,
  `timeline_behindTheScenes`. ⚠ `messages` is all-or-nothing: a host's
  catalog must carry them.
- **An area's «To our … timeline» link goes to /timeline.**
  `areaDestination` builds it with `timelineHref`, and the default
  `common_seeAllHref` is `/timeline` (it was `/transparency`). The param is
  still `category`, so a host that keeps its own `common_seeAllHref` row
  only has to point it at the new page.
- **⚠ `ProjectCardData` gains two REQUIRED fields**, `partner: string | null`
  and `images: PictureData[]`. A host's projection that omits them stops
  compiling (the website's `projectCardSchema`, vit-brain's `toProjectCard`).
- **⚠ Four new REQUIRED wording keys** in `UiMessages`:
  `projects_behindTheScenes`, `projects_toProject`,
  `projects_seeAllCollaborations`, `projects_seeAllPassion` — each a sentence
  with `**bold**` runs. A host's catalog must carry them.
- **`WhatWeDoPage` no longer renders `ProjectCard`**, and its `h1` is
  visually hidden outside edit mode. Its props are unchanged; a host should
  pass the groups `projectGroups` answers, or the showcase repeats in a list.
- **`WhoWeArePage` is the redesigned team page** and takes a new REQUIRED
  prop, `media: PageMedia<'who-we-are'>`. The team is portraits on the
  field's canvas (the stored `figureX/Y/Z` still place them), the board is
  greyscale portraits in a fixed `Scatter` stagger, the collaborators run
  beside the page's `collaborators` pictures, and the margins carry the
  `who-we-are` `PageDecor`. Its `h1` is visually hidden and no longer edits
  in place. A host must pass `media` and add `collaborators_in` to its
  catalog. `TeamFigure` and `TeamMemberCard` are unchanged and still
  exported; no page module reads them any more.
- **`CollaboratorList`** reads «**Name** in Project» (it was «Name ·
  Affiliation»), smaller, the link underlined in the text's own colour.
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
- **`TileMosaic`** draws its tiles from `components/ui/tile-shapes.ts`, the
  geometry it now shares with `ShapeMarker`. Its markup is unchanged.

## Removed

- **`transparencyHref`, `MilestoneListFilters` and `matchesMilestoneFilter`**
  — nothing writes a link to the old list or filters it in the browser any
  more. `TRANSPARENCY_PATH` and `MILESTONE_LIST_PARAMS` stay: a host reads
  them to redirect an old `/transparency?category=…` link to /timeline.
- **`GET_INVOLVED_REASON_KEYS`** (from `./content` and `./contract`): the
  reasons are gone; the services that replace them are `page_items` rows.
