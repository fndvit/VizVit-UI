/**
 * The contract, without the components: the vocabularies and the one reading
 * rule a host needs on the SERVER, where a `.svelte` import cannot go.
 *
 * Every other subpath mixes the two. `./edit` exports `localize` beside
 * `Editable.svelte`; `./config` exports `LOCALES` and `BASE_LOCALE` beside
 * `UiProvider.svelte`; `./content` exports `REACTIONS` beside the cards. A
 * host whose server code wants those VALUES has to import the barrel that
 * drags a component graph into a server bundle, so vit-brain imported the
 * types only and restated the values: `WEBSITE_LOCALES`, `CANONICAL_LOCALE`,
 * its own `REACTIONS`, and a `hasLocalizedText` re-derived from `localize`'s
 * body — four facts this package owns, one of them (the canonical locale)
 * with no binding at all.
 *
 * So this subpath is the seam that restatement was standing in for. It is
 * component-free BY TEST (`contract.test.ts` walks its import graph), which
 * is what makes it a promise rather than a description: adding a `.svelte`
 * anywhere beneath it fails here rather than in a consumer's server build.
 *
 * It adds almost nothing. Every name below is already exported from a
 * semantic subpath and stays there — this is a second door into the same
 * rooms, not a new floor, and the barrel remains the surface a component host
 * reads. `contract-names.test.ts` holds that to be true, name by name and from
 * the same source module; its `CONTRACT_ONLY` list names the three exceptions
 * (the two destination classifiers and the title format), each with its
 * reason, so a fourth cannot arrive unexplained.
 *
 * It was cut to fit ONE consumer, and the second one did not fit through it.
 * vit-brain's four restatements were the motive, so the first version carried
 * the locale vocabulary, the edit contract and REACTIONS — and of the fifteen
 * names fndvit-website's SERVER modules take from the barrel, it covered
 * exactly one. Its `schemas/{common,auth,comment,contact}.ts` and
 * `remote/result.ts` are read by `server/auth.ts`, `server/form-action.ts` and
 * eleven repositories, so that site reaches a sixty-component graph to obtain
 * string bounds and a hidden field's name.
 *
 * The fix moved no files, which is the tell that the seam was in the right
 * place and merely too narrow: `forms/constraints.ts`, `forms/transport.ts`,
 * `forms/types.ts` and `utils/paths.ts` were ALREADY component-free leaves —
 * they import nothing but `content/types.js`, or nothing at all. They were
 * what this subpath promises, with no door onto them. Now there is one, and
 * the guard walks them like the rest.
 */

export { LOCALES, BASE_LOCALE } from './config/types.js';
export type {
	Locale,
	NotParameterized,
	ParameterlessKey,
	SiteLink,
	UiMessages
} from './config/types.js';

export { localize } from './edit/types.js';
export type {
	CollectionRef,
	ContentRef,
	EditDescriptor,
	EditableEntity,
	EntityOp,
	LocalizedText,
	PropertyDescriptor,
	PropertyOption,
	PropertyType,
	PropertyValue,
	RecordTarget
} from './edit/types.js';

export { REACTIONS } from './content/types.js';
export type { Reaction, ReactionSummary, SortDirection } from './content/types.js';

// The two content vocabularies a host's zod enum derives from, the way its
// contact form already derives from CONTACT_CATEGORIES below. Values, because
// a type cannot be the source of an enum.
export { MILESTONE_CATEGORIES, PROJECT_KINDS } from './content/types.js';
export type {
	MilestoneCategory,
	ProjectKind,
	TimelineAreaData,
	TimelineAreaImage
} from './content/types.js';

// The figure vocabulary a team member's row stores: the poses, the head mode,
// where the label sits, and the bounds of its integers. The DRAWING stays off
// this door (0.33.0 kept `figure/paths` on `./primitives` alone); what comes
// through is the part a host's zod enum and CHECK constraint bind to, the way
// `projects.kind` binds to PROJECT_KINDS above. The module is a zero-import
// leaf, so the walk stays component-free.
export {
	ARM_POSES,
	LEG_POSES,
	HEAD_MODES,
	HEAD_SHAPES,
	LABEL_SIDES,
	LABEL_ALIGNS,
	FIGURE_OFFSET,
	FIGURE_PERCENT,
	FIGURE_POSITION,
	FIGURE_LAYER
} from './components/ui/figure/paths.js';
export type {
	ArmsPose,
	HeadMode,
	HeadShape,
	LabelAlign,
	LabelSide,
	LegsPose
} from './components/ui/figure/paths.js';
export type { TeamMemberData } from './content/types.js';

// The marker vocabulary a row stores (a page item's `marker`, an area's):
// which mosaic tile, in which hue. The DRAWING stays on `./primitives`
// (`ShapeMarker`); what comes through is the tuple a host's zod enum and
// CHECK constraint bind to, and the guard over an unknown value. A
// zero-import leaf, like the figure vocabulary above.
export {
	MARKER_SHAPES,
	MARKER_TONES,
	SHAPE_MARKERS,
	isShapeMarker,
	shapeMarkerParts
} from './components/ui/tile-shapes.js';
export type { MarkerShape, MarkerTone, ShapeMarkerName } from './components/ui/tile-shapes.js';

// The weeklies URL contract, both halves: the values a param stands for when
// absent, the names it travels as, and the parse that reads one back. The read
// half had three spellings across two repositories and this package's own test,
// and the round-trip case guarding them crossed against the test's copy.
export {
	WEEKLIES_PATH,
	WEEKLY_LIST_DEFAULTS,
	WEEKLY_LIST_PARAMS,
	parseWeeklyListUrl,
	weekliesHref
} from './utils/weekly-list-contract.js';
export { MEDIA_PREFIX, foldMediaUrl, resolveMediaReference } from './utils/media-reference.js';
export { MILESTONE_LIST_PARAMS, TRANSPARENCY_PATH } from './utils/milestone-list-contract.js';
// The /timeline page's URL contract and the two vocabularies its rows store
// (the kind, how much of the date is known) — what a host's query schema, zod
// enums and CHECK constraints derive from.
export {
	TIMELINE_DEFAULT_FORMAT,
	TIMELINE_FORMATS,
	TIMELINE_PARAMS,
	TIMELINE_PATH,
	timelineHref
} from './utils/milestone-list-contract.js';
export type { TimelineFilters, TimelineFormat } from './utils/milestone-list-contract.js';
export { DATE_PRECISIONS, MILESTONE_KINDS } from './content/types.js';
export type { DatePrecision, MilestoneKind, MilestoneProjectLink } from './content/types.js';
export type {
	WeeklyListFilters,
	WeeklyListPage,
	WeeklyListServerData
} from './utils/weekly-list-contract.js';

// The page-copy vocabulary: which blocks each static page reads. A host's
// `+page.server.ts` builds `PageCopy<P>` from it and a CMS's producer binds
// its own per-page format table to it, both on the server.
export { PAGE_COPY_KEYS } from './content/pages.js';
export type { CopyEditFor, CopyKey, PageCopy, PageId } from './content/pages.js';
// The two other page formats, declared the same way: which picture slots and
// which item lists each page has. A host's repository answers them and a CMS
// binds its editors to them.
export { PAGE_ITEM_SECTIONS, PAGE_MEDIA_KEYS } from './content/pages.js';
export type { ItemPageId, ItemSection, MediaKey, MediaPageId, PageMedia } from './content/pages.js';
export type { PageItemData, PictureData } from './content/types.js';
// /transparency's public documents: the category vocabulary a host's CHECK
// and a CMS's select derive from, and the shape a repository answers.
export { DOCUMENT_CATEGORIES } from './content/types.js';
export type { DocumentCategory, DocumentData } from './content/types.js';
// What /what-we-do shows of the projects: the counts, the «See all»
// destinations and the grouping a host's load applies to its one query.
export { PROJECT_SEE_ALL_HREF, WHAT_WE_DO_SHOWN, projectGroups } from './content/projects.js';
export type { ProjectGroups } from './content/projects.js';
// A project's story — its «behind the scenes» page — as blocks: the vocabulary
// a host's schema and the store's check derive from, and the one reading of it.
export {
	BODY_FALLBACK,
	STORY_BLOCK_TYPES,
	STORY_FIGURE_LAYOUTS,
	STORY_FIGURE_PICTURES,
	hasStory,
	isEmptyStoryBlock,
	renderStory
} from './content/story.js';
export type {
	StoryBlock,
	StoryBlockType,
	StoryFigureBlock,
	StoryFigureLayout,
	StoryImage,
	StorySection,
	StoryTextBlock
} from './content/story.js';
export type { ProjectArticleEdit, StoryBlockEdit } from './content/types.js';
export type {
	ArticleEdit,
	ProjectArticleData,
	ThemeData,
	WeeklyArticleData,
	WeeklySourceData
} from './content/types.js';

export { CONTACT_CATEGORIES } from './content/types.js';
export { COMMENT_STATUSES } from './content/types.js';
export type {
	CommentStatus,
	ContactCategory,
	FieldConstraint,
	FormFailReason
} from './content/types.js';

export {
	COMMENT_BODY,
	CONTACT_MESSAGE,
	CONTACT_NAME,
	DISPLAY_NAME,
	EMAIL,
	LOGIN_PASSWORD,
	PASSWORD
} from './forms/constraints.js';

export {
	hasNewsletterIntent,
	HONEYPOT_FIELD,
	isNewsletterIntent,
	NEWSLETTER_INTENT_PARAM,
	NEWSLETTER_INTENT_VALUE,
	withNewsletterIntent
} from './forms/transport.js';

export type {
	FormFail,
	FormFieldIssue,
	FormResultLike,
	FormResultOf,
	KeyedRemoteForms,
	RemoteField,
	RemoteFormAttributes,
	RemoteFormInstance
} from './forms/types.js';

// `isPathUnder` is deliberately absent: `Nav` and `Sidebar` reach it by relative
// import and no host has ever imported it, so exporting it pinned a prefix rule
// into semver for nobody. See utils/paths.ts.
export { buildQueryString, isExternalUrl, isInternalPath } from './utils/paths.js';

/**
 * The browser-title format. On `./contract` because its second reader is a
 * host's error page, which composes a title without rendering `PageShell`.
 */
export { documentTitle } from './utils/document-title.js';

/**
 * The descriptor factories. `edit/helpers.ts` imports nothing but types from
 * two modules this subpath already anchors, so it needed a door rather than a
 * split.
 *
 * They were reachable only beside the components, which cost vit-brain an
 * eslint exception that switched `no-restricted-imports` off WHOLESALE for the
 * two files calling one factory each — and one of those, `mirror.ts`, is
 * already reached from a server repository by `import type`. A per-specifier
 * door replaces a per-file hole.
 */
export {
	chromeEdit,
	chromeProperty,
	collectionOf,
	entityEdit,
	entityProperty,
	pageCopyEdit
} from './edit/helpers.js';
