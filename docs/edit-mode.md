# Edit mode

Every content component can make its text editable in place. The design has
one rule: **the package never talks to a database.** Editability is data the
host app injects; persistence is a function the host app provides.

## The three pieces

**1. The adapter** — install once, where the editing app decides:

```ts
import { EDIT_CHROME, setEditAdapter } from '@vit-foundation/ui';

let editing = $state(false);

// Two arguments, both required: the adapter that persists, and the package's
// live edit chrome — the contenteditable, the property panel, the link modal.
// Only a host that installs the chrome ever imports it, which is what keeps
// it out of a read-only host's bundle.
setEditAdapter(
	{
		get isEditing() {
			return editing; // reactive getter — gates every affordance live
		},
		save: async (descriptor, value) => {
			// Persist { [descriptor.locale]: value } into the localized column
			// descriptor.ref names. Merge, never replace; reject an empty 'ca'
			// (it is the canonical, database-required locale). Reject on any
			// failure — the editor keeps the draft and shows the error state.
			await myBackend.saveContent(descriptor, value);
		}
	},
	EDIT_CHROME
);
```

The adapter has three OPTIONAL members beyond `save`, and each one unlocks a
capability exactly where the host implements it:

```ts
setEditAdapter({
	get isEditing() { … },
	save, // inline localized text — the original contract, unchanged

	// Panel properties: dates, urls, enum members, image paths — strings on
	// the wire; a `flag` row hands a boolean; null clears a `nullable` one.
	saveProperty: async (descriptor, value /* PropertyValue */) => { … },

	// Structural collection ops: create (optionally anchored), remove,
	// reorder. Field values NEVER travel here — one save path per value.
	applyOp: async (op) => { …; return { id: newId } },

	// Image upload; resolves to the stored path an 'image' property saves.
	// Leave it off and image rows fall back to a plain path input.
	uploadImage: async (descriptor, file) => path,
	// Optional: the host's own full form for one row, or a new one (no id).
	openRecord: (target) => { … },
	// Optional: one patch per canvas gesture — { x?, y?, z?, size? }.
	savePlacement: async (target, placement) => { … }
}, EDIT_CHROME);
```

No adapter installed (or `isEditing` false, or no descriptor passed) means
every edit prop is inert and the render is byte-identical to read-only.
That is the foundation website's whole guarantee: it never calls
`setEditAdapter`, so nothing there can ever become editable — and since the
live chrome lives under `edit/live/` and is reached only through the table a
host passes, nothing there ships the editing code either
(`live-isolation.test.ts` walks every renderer's imports to keep it so). The same
triple gate covers the new surface: a property panel or add/remove control
renders only when its descriptor is present AND the adapter is editing AND
the capability method exists.

**2. The descriptors** — say what a string is:

```ts
import { pageCopyEdit, entityEdit, chromeEdit } from '@vit-foundation/ui';

// One page_content block:
pageCopyEdit('home', 'hero_title', 'ca', { label: 'Títol de portada' });

// Several fields of one row — name the row once:
const edit = entityEdit('weeklies', weekly.id, locale);
edit('title', { label: 'Títol' });
edit('excerpt', { format: 'multiline' });
edit('body', { format: 'richtext' });

// One interface-wording message (a UiMessages catalog key):
chromeEdit('footer_rights', locale);

// Panel properties — scalar fields that can't hold a caret. Name the row
// once, like entityEdit:
const property = entityProperty('milestones', milestone.id);
property('occurred_on', { type: 'date', label: 'Data' });
property('link_url', { type: 'url', label: 'Enllaç', nullable: true });

// Wording in attribute positions (an <option> label, a placeholder) is a
// chrome PROPERTY — it edits through a panel, not a caret:
chromeProperty('weeklies_searchPlaceholder', { type: 'text', label: 'Placeholder' });

// A collection at one render site (scope disambiguates repeats):
collectionOf('milestones');
```

Property types: `text`, `url`, `date`, `select` (pass `options`), `image`,
`flag`. A `nullable` property gets a clear affordance and saves `null` when
emptied. A `flag` is the two-state row — editorial state, mostly: its value is
a BOOLEAN (`PropertyValue = string | boolean | null`), the panel renders a
select worded from the catalog keys `on` / `off` (default `status_published`
/ `status_draft`; an opening passes `status_open` / `status_closed`), and the
adapter receives `true`/`false`. The cards derive it from their data —
`value: !draft` — so no host spells a `'true'`/`'false'` select and no card
stringifies a boolean:

```ts
status: property('is_published', { type: 'flag', label: 'Estat' });
status: property('is_open', {
	type: 'flag',
	label: 'Estat',
	on: 'status_open',
	off: 'status_closed'
});
```

The four wording keys (`status_published` «Publicat», `status_draft`
«Esborrany», `status_open` «Oberta», `status_closed` «Tancada») are REQUIRED
`UiMessages` keys — a host passing its catalog wholesale adds them.

Labels of INTERACTIVE controls — nav links, submit buttons, pagination,
filter chips, form-field labels, the sort label — edit through `ActionLabel`:
while the adapter is editing, the control is replaced by its label as
editable text (a caret inside a live control would activate it) and comes
back when editing turns off. `Field` swaps only its `<label>` line, so the
input stays rendered and live. `Nav`, `Footer` and `FilterChips` take an
`editFor` prop because the host owns the wording behind their entries (a
route's message key, a theme's localized name); the form buttons, labels,
Pagination, read-more links and timeline category labels resolve their own
keys through `config.messageEdit`. Wording that cannot hold a caret at all —
`<option>` labels, placeholders — edits through a property PANEL over a
`chromeProperty` descriptor instead; only aria strings and parameterized
messages stay exclusively with the host's wording editor.

LINKS use `LinkEdit` instead — one MODAL everywhere, because a link's
halves belong to one gesture. While editing, the control swaps for a button
wearing the label plus a pencil hint; clicking it opens the dialog (Text +
Adreça, plus any host-supplied `extras` rows and a confirmed Elimina when a
`removeOp` rides along), and Desa commits only the halves that changed — the
text through `adapter.save`, the rest through `adapter.saveProperty`, removal
through `adapter.applyOp`. The signup/login links in `NewsletterSignup` and
`CommentSection` route through it over the OPTIONAL catalog keys
`comments_signupLinkHref` / `comments_loginLinkHref` (a host whose catalog
lacks them keeps the built-in `/signup` and `/login` paths byte-identically),
and `Nav`/`Footer` menu entries open the same modal with their href, order
and removal — `editFor` supplies the text half, `propertiesFor` the rest.

Interface wording is offered by the components themselves: pass
`messageEdit: (key) => chromeEdit(key, locale)` in the `UiProvider` config and
each component wraps its own parameterless, plain-text message sites in
`Editable`. The rule that a parameterized message must never be edited as
text — its rendered form is one interpolation, not the template — is a TYPE:
`ParameterlessKey` (the `UiMessages` keys whose message takes no arguments,
derived from the signatures) is what `messageEdit` and `chromeEdit` accept,
so `chromeEdit('pagination_status', …)` fails to compile. `chromeProperty`
takes `NotParameterized<K>` instead: any key but the package's own
parameterized ones, because a panel row may name wording the components
never render themselves (the site's search placeholder) and only the host
can vouch for those. Strings in interactive or attribute positions (buttons,
`<option>`s, placeholders, aria labels) are not offered inline either and
stay with the host's own wording editor. Without `messageEdit` (every app
but a CMS) those strings render as plain text.

`format` decides the editing behaviour: `'text'` (default) commits on Enter
and forbids newlines, `'multiline'` commits on Cmd/Ctrl+Enter, `'richtext'`
opens RichText's source editor. `label` becomes the control's accessible name.

**3. The components** — pass descriptors to the fields you want editable:

```svelte
<WeeklieCard {weekly} edit={{ title: edit('title'), excerpt: edit('excerpt') }} />
<TimelineMilestone {milestone} edit={{ title: …, body: … }} />
<TeamMemberCard {member} edit={{ role: …, bio: … }} />
<JobList {jobs} editFor={(job) => ({ title: …, description: … })} />
<CopyIntro text={copy.intro} edit={pageCopyEdit('home', 'intro', locale)} />
<RichText body={weekly.body} edit={edit('body', { format: 'richtext' })} />
```

For a render site the components don't cover, wrap it with the primitive:

```svelte
<Editable edit={pageCopyEdit('home', 'hero_title', locale)} value={copy.hero_title}>
	{#snippet children(text, attrs)}
		<h1 {...attrs}>{text}</h1>
	{/snippet}
</Editable>
```

`Editable` renders no element of its own — the snippet owns the tag, and the
attrs bag carries `contenteditable`, the textbox role, and the state hooks.

## The editor chrome (frames, panels, collections)

`EditFrame` is the page-builder wrapper a component mounts INSIDE its own
root element: while editing it outlines the block on hover/focus and shows a
corner toolbar — a pencil opening the property panel (an `EditPopover` holding
an `EditPanel` of rows), and a trash that confirms (`ConfirmDialog`, over
Modal) before applying a remove op. Inactive it renders its children alone,
with zero wrapper element.
A spec may also name a `record` (`{ entity, id }`): with an adapter that
implements `openRecord`, the toolbar shows a pencil that opens the host's full
form for that row — for what a panel of scalar rows cannot hold, such as text
in three languages — and the panel's door goes: the form holds everything the panel
would, and two buttons for overlapping fields read as two things to learn.
Inside such a frame `Editable` is inert too: one door per card, the same door
for every field — a caption edited in place beside a form that edits it was
two ways to change one thing, and the inline way reached only the localized
columns. A host without `openRecord` keeps the panel and the inline editing;
both doors wear the same pencil, since to the person editing either is «edit
this».
Page copy and chrome wording, which have no record, edit inline as ever. `TeamFigure` edits nothing inline and opens no panel for
that reason; every card's map takes the same `record`.

`AddSlot` is the "+" of an editable collection; it applies a `create` op,
optionally anchored before an existing row. Lists own identity and order, so
collection wiring lives on the LIST component:
A slot may name a `record` (`{ entity }`): with an adapter that implements
`openRecord`, the click opens the host's form for a NEW row instead of creating
a seeded one in place; without one, the op applies as ever. The `op` may be
left out of such a slot: it is live wherever either way of adding is.
`TeamFigureField` does this — a new member is a whole person, not a blank to
fill in after.

```svelte
<Timeline
	{milestones}
	collection={collectionOf('milestones')}
	editFor={(m) => ({
		title: …, body: …,
		label: `Fita: ${m.title}`,
		occurredOn: property('occurred_on', { type: 'date', label: 'Data' }),
		category: property('category', { type: 'select', label: 'Categoria' }),
		linkUrl: property('link_url', { type: 'url', label: 'Enllaç', nullable: true }),
		image: property('image_url', { type: 'image', label: 'Imatge' })
	})}
/>
```

Timeline injects each milestone's remove op from `collection` and renders add
slots between and after the cards. It offers NO reorder: order derives from
`occurredOn`, so editing the date IS the reorder. The category select fills
its options from the same labels the category chip renders.

`Placeable` is the canvas item's wrapper, the sixth chrome module: with a
`PlaceableSpec` (`label`, the row `target`, its resolved `placement`, the other
items' `layers`, the `bounds` each key may be written as) and an adapter that
implements `savePlacement`, it gives the item a drag surface, a grip whose
arrow keys nudge it (Shift for big steps, + and − resize, Escape drops an
unsaved nudge), a corner that resizes it and two layer buttons. Every gesture
ends in ONE `savePlacement(target, patch)` holding only what changed — a move
writes both axes, since an unplaced item's automatic place is not stored — so
a drag is one write and one revision. The item is previewed where it will land
until the host's refresh brings the stored placement back; a rejected save
drops the preview. The canvas decides whether it is one: the handles show and
take gestures only where it sets `--vit-placement: on` (and the
`--vit-placement-*` tokens) around a `[data-vit-placement-canvas]` element,
which is what its lengths are thousandths of. `TeamFigureField` is the one
canvas. `EditChrome.Placeable` is optional, so a host's own chrome table still
type-checks; without it, or without `savePlacement`, the item renders
read-only.

Every list with a `collection` prop — Timeline, CollaboratorList, JobList,
FeatureList, Nav, Footer — reads its structural half through one helper,
`collectionEditing(() => ({ collection, editFor }))` (exported from `/edit`
for a host's own lists): `add` is the create op for the trailing add slot,
`addBefore(id)` the anchored one, and `mapFor(row)` returns the host's edit
map with the remove op injected — for rows carrying an `id`, and only while
the collection is named, the adapter is editing AND `applyOp` exists. Both
answer `undefined` otherwise, so a template's `{#if}` is the whole gate.

### Coverage

The same shapes across the content components:

| Component                       | Inline text                                                                                                                                                                                                  | Panel properties                                                                                                                                                 | Collection ops                                                                      |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Timeline                        | title, body, category                                                                                                                                                                                        | occurredOn, category, linkUrl, image, status (`flag`, `!draft`)                                                                                                  | add, remove                                                                         |
| WeeklieCard                     | title, excerpt                                                                                                                                                                                               | image, status (`flag`, `!draft`)                                                                                                                                 | — (own authoring flow)                                                              |
| ProjectShowcase, ProjectFeature | title, excerpt, partner — the same `ProjectEditMap` and panel as ProjectCard; ProjectTile opens the title only                                                                                               |                                                                                                                                                                  |                                                                                     |
| ProjectCard                     | title, excerpt                                                                                                                                                                                               | kind (options auto-filled), publishedOn, externalUrl, image, status (flag)                                                                                       | — (host-level)                                                                      |
| TeamMemberCard                  | role, bio                                                                                                                                                                                                    | name (plain text), photo                                                                                                                                         | — (host-level)                                                                      |
| CollaboratorList                | —                                                                                                                                                                                                            | personName, affiliation, url (all plain text)                                                                                                                    | add, remove (rows with id)                                                          |
| JobList                         | title, description                                                                                                                                                                                           | postedOn, status (`flag`, `!draft`; word it `status_open`/`status_closed`)                                                                                       | add, remove (rows with id)                                                          |
| FeatureList                     | label, title, body, highlight                                                                                                                                                                                | marker (`select`, options auto-filled from `SHAPE_MARKERS`, «—» for none), href (`url`), status (`flag`, `!draft`)                                               |
| SearchInput                     | —                                                                                                                                                                                                            | the placeholder (`placeholderEdit`)                                                                                                                              | —                                                                                   |
| SortSelect                      | its label (ActionLabel)                                                                                                                                                                                      | the option labels (`optionsEdit`)                                                                                                                                | —                                                                                   |
| ContactForm                     | labels, submit, copy                                                                                                                                                                                         | category option labels + post-submit feedback (own keys)                                                                                                         | —                                                                                   |
| Nav / Footer                    | one `LinkEdit` modal per entry: text (`editFor`) + href, order (`propertiesFor`) + Elimina; the footer's name and Home inline                                                                                | —                                                                                                                                                                | add (`collection`)                                                                  |
| NewsletterSignup                | copy, the privacy line; links via `WordedLink` (text + href modal)                                                                                                                                           | —                                                                                                                                                                | —                                                                                   |
| CommentSection                  | copy, «Respon»; links via `LinkEdit` (text + href modal)                                                                                                                                                     | —                                                                                                                                                                | —                                                                                   |
| CardMedia                       | —                                                                                                                                                                                                            | — (renders a placeholder when the src is missing or 404s)                                                                                                        | —                                                                                   |
| HomePage                        | every copy block (`edit.copy`), the scroll hint, «…o explora'n un»; full-timeline, weeklies + CTA links via `WordedLink`                                                                                     | the search placeholder; link hrefs (`*Href` keys)                                                                                                                | via `areaFor` / `themeFor`                                                          |
| ThemeCollage                    | the name                                                                                                                                                                                                     | the picture (`image`)                                                                                                                                            | — (themes are managed with the weeklies)                                            |
| TimelineArea                    | title, body                                                                                                                                                                                                  | category (`select`, «—» for none), href (`text`), status (`flag`, `!draft`); `record` for the pencil                                                             | add / remove via `TimelineAreas`' `collection` (the add slot opens the host's form) |
| WhoWeArePage                    | copy; role, bio and quote per portrait                                                                                                                                                                       | per card via `memberFor`; per row via `collaboratorFor`                                                                                                          | add, remove (`collaborators`)                                                       |
| WhatWeDoPage                    | copy, the h1 (`nav_whatWeDo`)                                                                                                                                                                                | per card via `projectFor`                                                                                                                                        | —                                                                                   |
| GetInvolvedPage                 | copy (the h1 is `services_heading`), each service's and action's texts via `itemFor`                                                                                                                         | per item via `itemFor` (marker, href, status), per opening via `jobFor`                                                                                          | add, remove (`services`, `actions`, `jobs`)                                         |
| TimelinePage                    | copy (`heading`), `timeline_empty`, kind chips (`milestone_kind_*`), `timeline_behindTheScenes`, `common_readMore`                                                                                           |
| ContactPage                     | its two copy blocks (`contact_heading`, `contact_intro`)                                                                                                                                                     | —                                                                                                                                                                | —                                                                                   |
| TransparencyPage                | copy (the h1 is `mission_heading`); each mission point's and link's texts via `itemFor`; each area's title and body via `areaFor`; each document's title via `documentFor`                                   | per item via `itemFor` (marker, href, status); per area via `areaFor` (category, href, status); per document via `documentFor` (category, url, signedOn, status) |
| LegalPage                       | heading; body via RichText                                                                                                                                                                                   | —                                                                                                                                                                | —                                                                                   |
| WeekliesPage                    | copy, the h1 (`nav_weeklies`), `weeklies_empty`, theme chips (`themeFor`'s `name`)                                                                                                                           | the search placeholder, the sort options; per card via `weeklyFor`                                                                                               | —                                                                                   |
| ProjectPage                     | title, excerpt, each story block via `storyFor(index)` (a text block's text, a figure's caption), the body of a story-less project (`ProjectArticleEdit`), `projects_storyKicker`, `projects_backToWhatWeDo` | —                                                                                                                                                                | —                                                                                   |
| WeeklyPage                      | title, excerpt, body (`ArticleEdit`), `back_label`, `weeklie_sources`, `weeklie_keepExploring`                                                                                                               | —                                                                                                                                                                | —                                                                                   |

The page modules (`HomePage` … `WeeklyPage`, [content reference](./components/content.md#pages))
take ONE `edit` prop with every member optional: `copy` answers a descriptor
per copy block by its key (`CopyEditFor<P>`), the `*For` members answer a
card's map per row (reading the `id` the host put on the data), and a
`CollectionRef` member (`collaborators`, `jobs`, `milestones`) turns on the
list's add slot and removes. Their chrome wording needs no member — the
modules read `config.messageEdit` for their own keys, as the components do.
A read-only host passes no `edit` and no `messageEdit`, and the render is
the website's markup, byte for byte.

A collaborator, job or nav-link row offers structural affordances only when
its data carries an `id` — a remove op needs an identity, and read-only hosts
never pass one. Plain-text columns (a person's name, an affiliation, an href)
edit through panels, never inline: the per-locale inline contract does not
apply to them. Cards whose data sets `draft: true` wear the «Esborrany» chip
(`editMessages.edit_draftBadge`) — the flag is CMS-only, the public site
never sets it. Still out: aria strings, and post-submit feedback outside
ContactForm (Traduccions covers them).

Every string the editor chrome shows (Desant…, Elimina, Afegeix…) comes from
`config.editMessages` — a separate catalog from `messages`, because editor
copy belongs to the CMS host and must never leak into the site's wording
table. Override it wholesale via the `UiProvider` config; the defaults are
Catalan.

## The editing UX (what the attrs bag implements)

Click into an outlined text and type; the DOM owns the draft. Blur or Enter
commits (Cmd/Ctrl+Enter for multiline); Escape reverts to the last saved
value. While saving the text dims; a failed save keeps the draft on screen
in the error outline so nothing typed is lost. State is announced through a
visually-hidden `role="status"` region (Desant… / Desat / Error en desar).
The outline styles live in `base.css` under `[data-vit-editing]` — import it.

A block with no text — a row the CMS has not written yet — carries
`data-vit-empty`, whose value is `editMessages.edit_emptyPlaceholder()`
(«Buit — clica per escriure»). `base.css` prints it with `::before`, faded,
inside a faint ring, so the block has something to see and click. It is
not in the node's text, so it never reaches the draft, and it goes with the
first keystroke.

A card title being edited renders as plain text instead of its link: a
contenteditable inside an anchor still navigates on click.

## The save contract, precisely

- One field, one locale per save: merge `{ [locale]: value }` into the stored
  jsonb — the shape is `{ ca: string; en?: string; es?: string }`
  (`LocalizedText`), Catalan canonical and required.
- Resolve ⇒ the editor settles to idle and keeps the committed text.
- Reject ⇒ error state, draft kept, reader decides whether to retry.
- The adapter is also where authorization lives. The package gates nothing —
  render edit descriptors only for users your server will actually allow, and
  re-check on every save server-side.
