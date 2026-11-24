# Content renderers

`import { … } from '@vit-foundation/ui/content'` — the components that
present database content. All prop-driven (no component fetches anything),
all edit-mode capable through per-field descriptor maps
([edit mode guide](../edit-mode.md)). The structural data shapes they consume
(`WeeklyCardData`, `MilestoneData`, …) export from the same entry point — a
host app's own row types satisfy them structurally.

## WeeklieCard

A weekly's listing card: number, date, square image, linked title, excerpt.

| Prop     | Type                                  |
| -------- | ------------------------------------- |
| `weekly` | `WeeklyCardData`                      |
| `edit?`  | `{ title?, excerpt? }: WeeklyEditMap` |

While the title is being edited it renders as plain text, not a link — a
contenteditable inside an anchor still navigates on click.

## ProjectCard

A project card, `variant: 'wide'` (collaboration rows) or `'grid'` (tiles).
Title links to the story, the external URL, or renders plain — per the row's
`hasStory`/`externalUrl`. Props: `project: ProjectCardData`, `variant?`,
`edit?: ProjectEditMap` (`title`, `excerpt`). No page module renders it since
/what-we-do was redesigned; it stays exported for a host's own listings.

## ProjectShowcase, ProjectFeature, ProjectTile

The three drawings /what-we-do makes of a project. All take
`project: ProjectCardData` and `edit?: ProjectEditMap`, and share one frame
(`project-frame.ts`: the panel's rows and the pencil's record).

- **`ProjectShowcase`** — the latest project, large: a `kicker` snippet (the
  band's heading), the title, the `partner` line, the excerpt and the story
  link beside the cover at its own proportions.
- **`ProjectFeature`** — a collaboration row: `images` as an `ImageCollage`
  (the cover alone when the gallery is empty) beside date, title, `partner`,
  excerpt and «To the **behind the scenes**». `align: 'left' | 'right'` is the
  side the words stand on.
- **`ProjectTile`** — a passion project: the cover and its title, placed by
  `title: 'left' | 'below' | 'above' | 'right'` (`PROJECT_TILE_TITLES`; the two
  sides are a `VerticalLabel`). Hover or focus blurs the picture behind the
  tile's two doors — the project's own site and its story — which are real
  links; a device with no hover shows them under the picture.

`ProjectCardData` carries `partner: string | null` and `images: PictureData[]`
for them. `projectGroups`, `WHAT_WE_DO_SHOWN` and `PROJECT_SEE_ALL_HREF`
(`./content`, `./contract`) are the page's grouping, counts and «See all»
destinations.

## StoryBody, PagePreview

A project's own page — its «behind the scenes» — is `ProjectPage`, built from
these two.

- **`StoryBody`** — `story: StoryBlock[]`, `body?`, `edit?`. Draws
  `renderStory(story, body)`: a `text` block through `RichText` (the
  mini-format), a `figure` as its pictures and caption, placed by `layout`
  (`left`, `right`, `pair`, `wide` — `STORY_FIGURE_LAYOUTS`). A block that
  would draw nothing is left out; a project with no story reads its `body`
  as one text block. Pictures are decorative (`alt=""`).
- **`PagePreview`** — `href`, `imageUrl?`. The live page as a sticky,
  clickable screenshot; without one, the address as a small card.

The block types, `renderStory` and `hasStory` are component-free
(`content/story.ts`) and on `./contract`, for a host's schema and load.

## Timeline

Horizontally scrolling milestone track (keyboard-focusable region);
`variant: 'full'` adds year markers. Props: `milestones: MilestoneData[]`,
`variant?: 'compact' | 'full'`, `editFor?: (milestone) => MilestoneEditMap`.

## TimelineAreas

The home timeline as a scrolly: a rail down the left with one node per area
(lab, education, tools) and the areas as full-height sections beside it. The
rail sticks while the sections flow. An area is current from the moment its
heading reaches the upper third of the screen: its node is `aria-current`
and sits at the top row, level with the heading, and every other node waits
at the bottom of the screen in the areas' order — moving between those
places as the reader scrolls. In the stacked flow an area's content enters
and leaves with the scroll — rising into place and brightening over the
lower third of the screen, fading and lifting as it goes out at the top —
and the nodes follow their headings: a node rides level with its heading while it is on screen
(ticked to it, its label hidden), parks at the top once the heading has
scrolled past and waits at the bottom while it is still to come, so no step
is ever named twice by a parked label and a heading at once. On a wide
screen with JavaScript and motion allowed it is a STAGE: the frame is pinned
for one screen of track per area and the areas lie over each other in it,
the one reached shown and the others off the frame, so the screen holds
still and the slide changes — a swipe with resistance: the wheel's travel
accumulates and the page only yields (the current slide lifts, the next
peeks in, ever more slowly) until a threshold, springing back if the gesture
stops short and, once it is passed, the cards moving whole — the current up
and out through the top of the frame, the next in through the bottom — on
one ease-in-out curve of ~640 ms; from
the splash to the first area and from area to area, arrow keys and a touch
swipe going a slide outright, and past the last slide the page is the
reader's again. The current node holds the top row; every other node,
passed or to come, waits at the bottom in order, so all the steps stay in
view. Stacked otherwise: the server
render, a phone, reduced motion, and a CMS editing (every frame in reach). Each area is a slide: the document snaps to an area's top
when the scroll rests near one (`scroll-snap-type: y proximity`, set on the
document for the region's lifetime), so a wheel's turn lands the next area
whole; a tick runs from the current node to its heading, and two decor
clusters hold the right edge of the screen. The line draws itself in as the
timeline rises into view. ONE document for every reader — without JavaScript, under
reduced motion, on a narrow viewport or while a CMS edits, the same DOM reads
top to bottom; only the rail's stickiness and the current mark are
progressive. Props: `areas: TimelineAreaData[]`, `areaHref: (area) => string`
(where «To our … timeline» goes — `areaDestination`'s one rule: the area's own `href`, else its category's history on the host's «see all» path, else no link; `HomePage` builds it from
`common_seeAllHref` and the category), `editFor?: (area) => TimelineAreaEditMap`,
`seeAll?: Snippet` (the closing link, bottom-right), `motion?: 'swipe' | 'scroll'`
(`swipe`, the default, is the stage below; `scroll` is the stacked flow
everywhere), and on the stage `entry?` and `exit?` (each `'swipe' |
'scroll'`, `swipe` by default): whether the run begins with the splash as
its first slide or at the first area after the page's own scroll, and
whether it ends with a swipe on to what follows the timeline or lets the
page scroll on from the last area. A reader the page's own scroll drops
between two slides is caught by their first gesture, which drives to the
slide in its direction. The stage sits under the fixed nav
(`--vit-splash-offset`). Wording:
`timeline_areasLabel`, `timeline_toArea({ area })`.

## ThemeCollage

The weeklies' themes as four labelled pictures, the way the home page offers
them: a staggered collage — one picture lower left with its name reading up
its side, one mid with the name under it, one high right with the name over
it, one under that with the name reading down its side — every picture in
the brand's plum (the photo's light over `--color-wine`), full colour under
the pointer; a theme without a picture is a flat tint. Each is a link to the
theme's weeklies. Props: `themes: ThemeData[]` (the first four are shown),
`themeHref(theme)`, `editFor?(theme) → ThemeEditMap { name?, image?, label? }`
(the name inline, the picture through the frame's panel), and a `lead`
snippet laid INSIDE the collage's grid over the first two columns of its
first row — the home page puts the band's heading, intro and search there,
so the high-right picture sits level with the heading whatever the copy's
length. Two columns and no stagger under 900px.

## TimelineArea

One area, one column at the design's measure: heading, paragraph (with
`**strong**` runs), the link to that area's history (`timeline_toArea`, whose
`**` runs the wording carries, with a long rule and head running on from it)
and, beneath, an `ImageCollage` of its first four pictures, each a link where
its `href` says (`TimelineAreaImage { url, href, label }`). A full-height
`<section>` whose `id` the rail anchors point at; `state` (`passed` /
`current` / `upcoming`, set by `TimelineAreas`) holds its pieces back until
the scroll brings it in. Props: `area`, `href`, `id`, `state?`,
`edit?: TimelineAreaEditMap` (`title`, `body` inline; `category`, `status`
in the panel; `record` for the pencil — no image row, the record form owns
the array, and no `removeOp`: an area is one row per category).

## TimelineMilestone

One milestone: category dot + label (colored by `MILESTONE_CATEGORY_COLOR`,
labels always accompany the color), date, title, body, optional image and
read-more (external URLs detected and rendered as bare anchors). Props:
`milestone: MilestoneData`, `edit?: MilestoneEditMap` (`title`, `body`).

## TimelineRail

The /timeline page's drawing of the milestones: one vertical line, the
entries on alternating sides of it, NEWEST first (it sorts — `timelineYears`
— so a host loads one list for this and for `Timeline`), under a band per
year carrying `timelineYearId(year)`.

The years UNFOLD AS THE READER SCROLLS. The server's document has every year
open (no JavaScript, print, crawlers). Once the script runs — and not under
reduced motion — the years below the newest fold to their line and each opens,
its entries arriving one after another, as its line nears the foot of the
screen; an opened year stays open. A folded year is never out of reach: the
scrubber, an anchor in the URL (`#timeline-year-2024`, `#timeline-entry-12`)
and keyboard focus moving inside all open it and every year above it at once
(`timelinereveal`, a bubbling event dispatched on anything inside a band).
`open="all"` never folds — a filter's and an editing host's.

One column on a narrow screen, the rail at the left edge. Props:
`milestones: MilestoneData[]`, `format?: 'expanded' | 'short'`,
`open?: 'newest' | 'all'`, `editFor?`, `collection?` (add slot before each
entry and at the end, removes; no reorder — the date is the order).

## TimelineEntry

One entry of the rail, carrying `timelineEntryId(id)`: the date at the
precision the row knows (`formatDateAt`: «05/11/2026», «abril del 2026»,
«2025») and its place, the title in its kind's colour
(`MILESTONE_KIND_COLOR`; the kind is also spelled out for assistive
technology), the `ShapeMarker` of its area on the rail
(`MILESTONE_CATEGORY_MARKER`) — above the rail's line and its own connector,
which stops at its edge on the title's middle.

`expanded` adds the pictures as an `EntryCollage` and, ON DEMAND, the text and
where it leads: under the pointer, on keyboard focus (an entry with something
to show is a tab stop), or after a tap, which toggles it. They are in the
document all along. Showing them moves nothing outside the entry: the entry
reserves one block (`--entry-stage`) and the collage gives up the room the
text takes, animated. An entry with no picture keeps its text's own room and
fades it in. An editing host shows everything. Where it leads: an entry with
a `project` offers «Go to the … project» (its `externalUrl`) and «behind the
scenes» (its `storyPath`); any other keeps its `linkUrl` under
`common_readMore`. `short` prints date and title only.

Props: `milestone`, `side?`, `format?`, `edit?: MilestoneEditMap` (`title`,
`body`, `location` inline; `occurredOn`, `datePrecision`, `kind`, `category`,
`project`, `linkUrl`, `image`, `status` in the panel — `project`'s `options`
are the host's). A `timelinearrive` event dispatched on it plays a brief
highlight (the scrubber does, on a jump).

## EntryCollage

A timeline entry's pictures as an irregular collage: up to four
square-cornered prints of different sizes, set off from one another, some
overlapping — never a grid. The arrangement is drawn from `seed` (the entry's
id; `entryCollage`, several compositions per count, mirrored on alternate
draws), so an entry keeps its own and its neighbour wears another. It fills
the box it is given both ways and crops each picture to its print (`cover`),
so it follows a box that shrinks. Props: `images: { url, alt? }[]`, `seed?`.
The home timeline's fixed, linked composition stays `ImageCollage`.

## YearScrubber

The rail in miniature: `years: ScrubberYear[]` (`{ year, groups }`, each group
a run of `ScrubberDot`s `{ id, label }`) — a link per year and A DOT PER ENTRY,
the dots of entries in the same or in consecutive months close together and a
space where a month or more went by with nothing (`timelineDotGroups` makes
the runs; an entry that only knows its year is a run of its own). Every dot
is a link named by its `label` that opens the year it lands in, scrolls there
smoothly (instantly under reduced motion), moves focus to the entry and plays
its highlight; the entry at the middle of the screen has the current dot and
its year the current year. `label` names the navigation. Where it stands is
the parent's layout.

## TeamMemberCard

Portrait, name, role, optional bio. `variant: 'featured' | 'board'`.
Props: `member: TeamMemberData`, `variant?`, `edit?: TeamMemberEditMap`
(`role`, `bio` — `name` is a plain-text column, not localized, so the
per-locale save contract doesn't apply to it; `name` and `photo` edit through
the frame's panel). The map also carries the eight `figure*` rows, which the
card ignores and `TeamFigure` reads.

## TeamFigure

One member as a `PersonFigure`, drawn from the row's optional `figure*`
fields (`TeamMemberData`): `figureArms`, `figureLegs`, `figureHead`
(`cutout` sits the photo on the neck, `circle` masks it, `drawn` uses the
outline whatever the photo — as does an empty `photoUrl`), `figureLabelSide`,
`figureLabelAlign`, `figureOffset` (px down, `FIGURE_OFFSET`'s range),
`figureHeadScale` and `figureSize` (percents, `FIGURE_PERCENT`'s range). The
vocabularies are `ARM_POSES`, `LEG_POSES`, `HEAD_MODES`, `LABEL_SIDES`,
`LABEL_ALIGNS` on `./contract`, so a host's enum derives from them.
Props: `member: TeamMemberData`, `edit?: TeamMemberEditMap`, `class?`.

Editing is one door and no inline text: the frame's pencil opens the host's
full form for the row (`edit.record`, with an adapter that implements
`openRecord`) — the name, the role and bio in every language, the photo and
the nine figure settings together. No panel: it would repeat the figure rows
behind a second button. With a `collection` on the field, the trash removes.

Sizing: `--vit-figure-width` is `--vit-team-figure-base` × `figureSize`, and
the offset is an in-flow `margin-top` × `--vit-team-figure-offsets` (both in
`tokens.css`; the field sets them per breakpoint). On the field's canvas it
also takes `placement` (the field's resolved x, y, layer and size) and
`layers` (the other figures' lowest and highest layer), which it sets as
`--vit-team-figure-x` / `-y` / `-z` and hands to the `Placeable` handles.

## TeamFigureField

The featured team between the brand shapes: `DecorShapes` left and right on
the home hero's grid, the figures on a CANVAS between them. Each member stands
at its row's `figureX` / `figureY` on its `figureZ` layer — thousandths of the
canvas WIDTH, both axes (`FIGURE_POSITION`, `FIGURE_LAYER` on `./contract`),
so the collage scales as one piece and the base width is `12cqi`. A member
with no position takes the next place of a centred row layout of four, its
`figureOffset` nudging it down, keyed on its index among ALL the members, so
moving one figure never moves another (`layout.ts`: `placeFigures`,
`canvasHeight`). The canvas grows to the lowest figure.

Narrow — the field's container under 40rem — the positions are ignored and the
figures flow in order (`sort_order`), wrapping like any list; below 900px the
shapes go, the base width drops to 6.5rem and offsets collapse. The switch is a
container query: the server renders both and no script decides.

Props: `members: TeamMemberData[]`,
`editFor?: (member) => TeamMemberEditMap | undefined`, `collection?:
CollectionRef` (turns on the add slot — which prefers the host's `openRecord`
form for a new member over a seeded row — and each figure's remove),
`as?: 'figure' | 'portrait'` (what stands at each place; a `TeamPortrait`
takes the same canvas, positions and handles), `shapes?: boolean` (the brand
shapes either side, on by default — off for a page whose margins carry
`PageDecor`), `class?`.
Where the adapter implements `savePlacement`, each figure on the canvas takes
the `Placeable` handles through its `record` (see the edit-mode guide).

## TeamPortrait

One member as the team page draws them: the cut-out photo on a mosaic tile,
the name, role and bio beside it, and the row's `quote` in a speech bubble
that shows under the pointer and on keyboard focus (a portrait with a quote
is a tab stop; the quote is in the document either way). The tile is the
row's `tile`, a name from `SHAPE_MARKERS` — its shape in its hue over a
ground the hue decides; null draws the photo alone.
`variant: 'team' | 'board'` — the board is greyscale (a CSS filter), with no
tile and no role.

Props: `member: TeamMemberData`, `variant?`, `edit?: TeamMemberEditMap`
(`role`, `bio`, `quote` inline; `name`, `photo` and `tile` in the frame's
panel — the `tile` select's options come from `SHAPE_MARKERS` unless the host
names its own; `record`, `removeOp`), `placement?`, `layers?` (the canvas's,
as on `TeamFigure`), `class?`. Where the record opens the host's form, no
text edits in place — the frame's rule — and an empty quote draws nothing.
The text column is `--vit-portrait-text-width` wide.

## CollaboratorList

«**Name** in Project»: the person in bold, the catalog's `collaborators_in`
word, and the affiliation — the project they collaborated in — as an outbound
link when the row has a `url`. Props: `collaborators: CollaboratorData[]`,
`editFor?`, `collection?`.

## JobList

Open roles with empty-state and newsletter nudge copy from `UiMessages`.
Props: `jobs: JobOpeningData[]`, `editFor?: (job) => JobEditMap`
(`title`, `description`).

## DocumentList

/transparency's «Financial reports»: the website's `documents` as one
labelled column per category (`DOCUMENT_CATEGORIES`: agreement, grant,
contract), set at three heights, one column on a narrow screen. A line with a
`url` is an outbound link to the file; one without is its title. A category
with no document is not drawn for a reader. Props: `documents:
DocumentData[]`, `editFor?: (document) => DocumentEditMap` (`title` inline;
`category`, `url`, `signedOn`, `status` in the panel; `record`),
`collection?: CollectionRef` — each column's add slot uses it scoped by its
category (`{ entity: 'documents', scope: 'grant' }`).

## AreaList

The `timeline_areas` rows as a row of small blocks — a shape, the name, the
paragraph, the link to that area's history — for /transparency. The shape is
derived from the area's category (`areaMarker`; a free section takes
`AREA_DEFAULT_MARKER`), never stored. Props: `areas: TimelineAreaData[]`,
`areaHref: (area) => string | null`, `label?`, `editFor?: (area) =>
TimelineAreaEditMap`, `collection?: CollectionRef`.

## FeatureList

One of a page's lists of small blocks — the website's `page_items` of one
`(page, section)` — as an editor grows it. `FeatureItem` draws one row.
Props: `items: PageItemData[]`, `variant?: 'marker' | 'rail' | 'links'`
(default `marker`), `scatter?: ScatterPreset`, `tone?`, `side?` (`rail`
only), `label?` (the list's accessible name), `editFor?: (item) =>
PageItemEditMap`, `collection?: CollectionRef`.

| Variant  | Draws                                                                           | Seen in                    |
| -------- | ------------------------------------------------------------------------------- | -------------------------- |
| `marker` | the row's `ShapeMarker`, then `label` (a kicker), `title`, `body`, `highlight`  | Transparency › the mission |
| `rail`   | `label` down the edge of a `LabelledBlock` holding `title`, `body`, `highlight` | Get involved › services    |
| `links`  | the row as one `ArrowLink` — `title` is the sentence, `href` the destination    | a page's calls to action   |

A null field draws nothing. An `href` makes the title the link in `marker`
and `rail` (and the turned label, on a rail): a site path through `Link`, an
`https://` URL as an outbound anchor, anything else plain text. With
`scatter` the items go through `Scatter`; without, they are a plain `ul`. An
empty list renders nothing.

`PageItemEditMap`: `label`, `title`, `body`, `highlight` inline; `marker`
(`select`, options filled from `SHAPE_MARKERS` unless the host names its
own), `href` and `status` in the panel; `record`, `frameLabel` (the frame's
accessible name — `label` is a field of the row here). While editing, a text
with a descriptor is drawn even when empty, a linked title is plain text, and
a rail's label is edited as a line above the block's text.

## SortSelect

The weeklies list's date-direction select.
Props: `value: SortDirection`, `onchange(value)`.

## Pages

The ten website pages, as modules: a route file becomes one tag over the
site's read projection, and a CMS opens the same tag with an `edit` map. Each
module wraps its content in `PageShell` (so it owns the browser title), reads
its interface wording from `UiMessages`, and renders the site's markup
byte-for-byte when no `edit` is passed and the provider has no `messageEdit`
— the inert `Editable`/`EditFrame`/`ActionLabel` path adds nothing.

| Module             | Data props (the site's `+page.server.ts` shape)                                                                                                           | Host adapters                                                                                                                              | `edit?`                                                                                                                                                           |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `HomePage`         | `content: PageCopy<'home'>`, `areas`, `themes`                                                                                                            | `onsearch(query)` — the host navigates to its /weeklies; `timelineMotion?`, `timelineEntry?`, `timelineExit?` (each `'swipe' \| 'scroll'`) | `HomePageEdit { copy?, areaFor?, areas? (collection), themeFor? }`                                                                                                |
| `WhoWeArePage`     | `content`, `media` (`PageMedia<'who-we-are'>`), `featured` (portraits on `TeamFigureField`'s canvas), `board` (portraits in a `Scatter`), `collaborators` | —                                                                                                                                          | `WhoWeArePageEdit { copy?, memberFor?, collaboratorFor?, collaborators?, members?: CollectionRef }`                                                               |
| `WhatWeDoPage`     | `content`, `latest?` (null = no showcase), `collaborations`, `passion`                                                                                    | —                                                                                                                                          | `WhatWeDoPageEdit { copy?, projectFor? }`                                                                                                                         |
| `GetInvolvedPage`  | `content`, `items: { services, actions }` (`PageItemData[]` each), `media: PageMedia<'get-involved'>`, `jobs`                                             | —                                                                                                                                          | `GetInvolvedPageEdit { copy?, itemFor?, services?, actions?, jobFor?, jobs? }` (the three last-named pairs' collections are `CollectionRef`s)                     |
| `TimelinePage`     | `content: PageCopy<'timeline'>`, `milestones`                                                                                                             | `query: { kind, category, format }` (server-parsed), `replaceUrl(path)`                                                                    |
| `ContactPage`      | `content` (its `contact_heading`, `contact_intro`)                                                                                                        | `form: ContactFormInstance` (preflighted, or the testing mock)                                                                             | `ContactPageEdit { copy? }`                                                                                                                                       |
| `TransparencyPage` | `content`, `items: { mission, statutes, reports }` (`PageItemData[]` each), `areas: TimelineAreaData[]`, `documents: DocumentData[]`                      | —                                                                                                                                          | `TransparencyPageEdit { copy?, itemFor?, mission?, statutes?, reports?, areaFor?, areas?, documentFor?, documents? }` (the five collections are `CollectionRef`s) |
| `LegalPage`        | `content: PageCopy<'legal'>`                                                                                                                              | —                                                                                                                                          | `LegalPageEdit { copy? }`                                                                                                                                         |
| `WeekliesPage`     | `content`, `themes: ThemeData[]`, `server: WeeklyListServerData`                                                                                          | `fetchPage`, `replaceUrl(path)` — see `createWeeklyList`                                                                                   | `WeekliesPageEdit { copy?, weeklyFor?, themeFor? }`                                                                                                               |
| `ProjectPage`      | `project: ProjectArticleData` (with `story`)                                                                                                              | —                                                                                                                                          | `ArticleEdit { title?, excerpt?, body? }`                                                                                                                         |
| `WeeklyPage`       | `weekly: WeeklyArticleData`, `related`, `comments`, `reactions`                                                                                           | `isLoggedIn`, `commentForm`, `replyFormFor`, `reactionForms`                                                                               | `ArticleEdit`                                                                                                                                                     |

The page-copy vocabulary — `PAGE_COPY_KEYS` (which section keys each page
reads; `get-involved` also carries the two blocks of its contact sub-page), and the types
`PageId`, `CopyKey<P>`, `PageCopy<P>`, `CopyEditFor<P>` — exports from here
and from `./contract`, so a host's server load builds `PageCopy<P>` from the
same tuple the module indexes. A `copy` editor is `(key: CopyKey<P>) =>
EditDescriptor | undefined`: a CMS answers a `page-copy` ref per block and
cannot name a block the page does not declare.

Two more page formats are declared the same way, as data only for now (the
components that render them arrive with the redesigned pages):

- **Page media** — `PAGE_MEDIA_KEYS` (which picture slots a page has:
  `who-we-are: ['collaborators']`, `get-involved: ['gallery']`), with
  `MediaPageId`, `MediaKey<P>` and `PageMedia<P>` (every declared slot →
  `PictureData[]`, an empty list for a slot nobody has filled). `PictureData
{ url, href, label }` is the picture `ImageCollage` takes;
  `TimelineAreaImage` is the same type under its first name.
- **Page items** — `PAGE_ITEM_SECTIONS` (which lists a page has:
  `transparency: ['mission', 'statutes', 'reports']`, `get-involved: ['services',
'actions']`), with `ItemPageId`, `ItemSection<P>` and `PageItemData { id,
draft?, label, marker, title, body, highlight, href }` — one item of a
  list an editor grows. `marker` is a shape's name, a plain `string | null`
  until the shape tuple is exported.

All of it exports from here and from `./contract`.

Wording is the module's own business: the h1 (`nav_*`), the empty states,
«…o explora'n un», the back link and the section headings edit inline through
`config.messageEdit`; the search placeholders, the sort options and the
`common_seeAll` / `cta_*` links edit through their panels and modals over
`chromeProperty`, gated on the same `messageEdit`. The category chips on
/transparency are `category_*` keys; the theme chips on /weeklies are entity
names, so that page takes `themeFor`.

Paging on `WeekliesPage` goes through `Pagination` → `Link` → `UiConfig.href`,
so a host that re-roots the site (a CMS mirror under `/website/pages`) supplies
that prefix ONCE, in `href`, and never wraps `hrefFor` itself.

## Helpers exported here

`renderBody` (the rich-text block parser), `renderInline` / `plainInline`
(its `**strong**` runs, and the text without them), `formatDate` / `yearOf`,
`MILESTONE_CATEGORY_COLOR` / `milestoneCategoryLabel(category, messages)` /
`areaMarker(area)` (the tile an area wears where it is listed),
`documentCategoryLabel(category, messages)` / `documentGroups(documents)`, `contactCategoryLabel(category, messages)`,
`REACTIONS`, `CONTACT_CATEGORIES`, `PAGE_COPY_KEYS`
(the page-copy vocabulary the page modules index by).

## The two list rules

Rune modules a listing page mounts in its script — the state that used to
sit in the site's route files, where nothing could test it.

`createUrlFilters({ path, initial, toQuery, onChange?, replaceUrl })` — filter
state that lives in the URL both ways: seeded from the server-rendered values
(`initial` is a thunk, read in an effect, so a same-route navigation re-seeds
it), mirrored back through `replaceUrl` on every `update(patch)`. `replaceUrl`
is REQUIRED: shallow routing belongs to the host's router, the package has
none. Returns `{ values, query, update }`.

`createWeeklyList({ server, fetchPage, locale, replaceUrl })` — the weeklies
index over those filters: `items`, `total` and `page` read the server data
until a filter change refetches page one through `fetchPage` (the host's
remote query) and takes over; a navigation drops the override and clears a
failed refetch; `hrefFor(page)` builds paging links that carry the filters
and omit defaults. `WEEKLY_LIST_DEFAULTS` (`{ sort: 'desc', page: 1 }`) is
exported so the host's query schema supplies the same values this module
omits.
