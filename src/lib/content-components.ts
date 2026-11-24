/**
 * Content renderers: the components that present database content — cards,
 * the timeline, listings. All prop-driven, all edit-mode capable, plus the
 * structural data shapes they consume.
 */
export { default as CollaboratorList } from './components/team/CollaboratorList.svelte';
export { default as JobList } from './components/jobs/JobList.svelte';
export type { JobEditMap } from './components/jobs/JobList.svelte';
export { default as FeatureList } from './components/features/FeatureList.svelte';
export { default as FeatureItem } from './components/features/FeatureItem.svelte';
export type { FeatureVariant, PageItemEditMap } from './components/features/FeatureItem.svelte';
export { default as ProjectCard } from './components/projects/ProjectCard.svelte';
export type { ProjectEditMap } from './components/projects/ProjectCard.svelte';
export { default as ProjectFeature } from './components/projects/ProjectFeature.svelte';
export { default as ProjectShowcase } from './components/projects/ProjectShowcase.svelte';
export { default as ProjectTile } from './components/projects/ProjectTile.svelte';
export { default as PagePreview } from './components/projects/PagePreview.svelte';
export { default as StoryBody } from './components/projects/StoryBody.svelte';
export { PROJECT_TILE_TITLES } from './components/projects/ProjectTile.svelte';
export type { ProjectTileTitle } from './components/projects/ProjectTile.svelte';
export { default as SortSelect } from './components/weeklies/SortSelect.svelte';
export { default as TeamMemberCard } from './components/team/TeamMemberCard.svelte';
export type { TeamMemberEditMap } from './components/team/TeamMemberCard.svelte';
// The featured team as figures: one member, and the scattered field of them.
export { default as TeamFigure } from './components/team/TeamFigure.svelte';
export { default as TeamFigureField } from './components/team/TeamFigureField.svelte';
export { default as TeamPortrait } from './components/team/TeamPortrait.svelte';
// The sixth `*EditMap`: its five siblings were exported and this one was not,
// so a host typing a collaborator's rows had to restate the shape.
export type { CollaboratorEditMap } from './components/team/CollaboratorList.svelte';
export { default as Timeline } from './components/timeline/Timeline.svelte';
export { default as TimelineMilestone } from './components/timeline/TimelineMilestone.svelte';
export type { MilestoneEditMap } from './components/timeline/TimelineMilestone.svelte';
// The /timeline page's drawing of the same rows: the vertical rail, one
// entry of it, and the rail in miniature.
export { default as TimelineRail } from './components/timeline/TimelineRail.svelte';
export { default as TimelineEntry } from './components/timeline/TimelineEntry.svelte';
export { default as YearScrubber } from './components/timeline/YearScrubber.svelte';
export type { ScrubberDot, ScrubberYear } from './components/timeline/YearScrubber.svelte';
export { default as EntryCollage } from './components/timeline/EntryCollage.svelte';
// The home timeline: the three areas as a scrolly, and one area of it.
export { default as TimelineAreas } from './components/timeline/TimelineAreas.svelte';
export { default as TimelineArea } from './components/timeline/TimelineArea.svelte';
export type { TimelineAreaEditMap } from './components/timeline/TimelineArea.svelte';
export { default as WeeklieCard } from './components/weeklies/WeeklieCard.svelte';
export type { WeeklyEditMap } from './components/weeklies/WeeklieCard.svelte';
export { default as ThemeCollage } from './components/weeklies/ThemeCollage.svelte';
export type { ThemeEditMap } from './components/weeklies/ThemeCollage.svelte';
// The nine PAGE modules: a website route is one tag over the site's read
// projection, and a CMS opens it with the module's `*PageEdit` map. Same door
// as the cards they compose — a page is content that renders, not chrome.
export { default as HomePage } from './components/pages/HomePage.svelte';
export type { HomePageEdit } from './components/pages/HomePage.svelte';
export { default as WhoWeArePage } from './components/pages/WhoWeArePage.svelte';
export type { WhoWeArePageEdit } from './components/pages/WhoWeArePage.svelte';
export { default as WhatWeDoPage } from './components/pages/WhatWeDoPage.svelte';
export type { WhatWeDoPageEdit } from './components/pages/WhatWeDoPage.svelte';
export { default as GetInvolvedPage } from './components/pages/GetInvolvedPage.svelte';
export type { GetInvolvedPageEdit } from './components/pages/GetInvolvedPage.svelte';
export { default as ContactPage } from './components/pages/ContactPage.svelte';
export type { ContactPageEdit } from './components/pages/ContactPage.svelte';
export { default as TransparencyPage } from './components/pages/TransparencyPage.svelte';
export type { TransparencyPageEdit } from './components/pages/TransparencyPage.svelte';
export { default as TimelinePage } from './components/pages/TimelinePage.svelte';
export type { TimelinePageEdit } from './components/pages/TimelinePage.svelte';
export { default as LegalPage } from './components/pages/LegalPage.svelte';
export type { LegalPageEdit } from './components/pages/LegalPage.svelte';
export { default as WeekliesPage } from './components/pages/WeekliesPage.svelte';
export type { WeekliesPageEdit } from './components/pages/WeekliesPage.svelte';
export { default as ProjectPage } from './components/pages/ProjectPage.svelte';
export { default as WeeklyPage } from './components/pages/WeeklyPage.svelte';
// The content vocabularies and data shapes, beside the renderers that consume
// them. `./contract` names the component-free ones a second time, by design.
export { plainInline, renderBody, renderInline } from './content/richtext.js';
export type { InlineRun, RichTextBlock } from './content/richtext.js';
// The marker vocabulary content rows store (`ShapeMarker` draws it, on `./primitives`).
export {
	MARKER_SHAPES,
	MARKER_TONES,
	SHAPE_MARKERS,
	isShapeMarker,
	shapeMarkerParts
} from './components/ui/tile-shapes.js';
export type { MarkerShape, MarkerTone, ShapeMarkerName } from './components/ui/tile-shapes.js';
export { PAGE_COPY_KEYS } from './content/pages.js';
export type { CopyEditFor, CopyKey, PageCopy, PageId } from './content/pages.js';
export { PAGE_ITEM_SECTIONS, PAGE_MEDIA_KEYS } from './content/pages.js';
export type { ItemPageId, ItemSection, MediaKey, MediaPageId, PageMedia } from './content/pages.js';
export type { PageItemData, PictureData } from './content/types.js';
export { DOCUMENT_CATEGORIES } from './content/types.js';
export type { DocumentCategory, DocumentData } from './content/types.js';
export { default as DocumentList } from './components/documents/DocumentList.svelte';
export type { DocumentEditMap } from './components/documents/DocumentList.svelte';
export { documentCategoryLabel, documentGroups } from './utils/documents.js';
export type { DocumentGroup } from './utils/documents.js';
export { default as AreaList } from './components/timeline/AreaList.svelte';
export { PROJECT_SEE_ALL_HREF, WHAT_WE_DO_SHOWN, projectGroups } from './content/projects.js';
export type { ProjectGroups } from './content/projects.js';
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
export {
	COMMENT_STATUSES,
	CONTACT_CATEGORIES,
	MILESTONE_CATEGORIES,
	PROJECT_KINDS,
	REACTIONS
} from './content/types.js';
export type {
	ArticleEdit,
	CollaboratorData,
	CommentData,
	CommentThreadData,
	CommentStatus,
	ContactCategory,
	FieldConstraint,
	FormFailReason,
	JobOpeningData,
	MilestoneCategory,
	MilestoneData,
	ProjectArticleData,
	ProjectCardData,
	ProjectKind,
	Reaction,
	ReactionSummary,
	ReactionTarget,
	SortDirection,
	TeamMemberData,
	ThemeData,
	TimelineAreaData,
	TimelineAreaImage,
	WeeklyArticleData,
	WeeklyCardData,
	WeeklySourceData
} from './content/types.js';
export {
	AREA_DEFAULT_MARKER,
	MILESTONE_CATEGORY_COLOR,
	MILESTONE_CATEGORY_MARKER,
	MILESTONE_KIND_COLOR,
	areaMarker,
	matchesTimelineFilter,
	milestoneCategoryLabel,
	milestoneKindLabel,
	timelineDotGroups,
	timelineEntryId,
	timelineYearId,
	timelineYears
} from './utils/milestones.js';
export type { TimelineYear } from './utils/milestones.js';
// The two list rules: URL-mirrored filters, and the weeklies index over them.
export { createUrlFilters } from './utils/url-filters.svelte.js';
export type { UrlFilters, UrlFiltersConfig } from './utils/url-filters.svelte.js';
export { createWeeklyList } from './utils/weekly-list.svelte.js';
export type { WeeklyList, WeeklyListConfig } from './utils/weekly-list.svelte.js';
// The list's contract is component-free on purpose, so ./contract carries it
// too — a host's +page.server.ts reads these without loading the grid.
export {
	parseWeeklyListUrl,
	WEEKLIES_PATH,
	weekliesHref,
	WEEKLY_LIST_DEFAULTS,
	WEEKLY_LIST_PARAMS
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
export { contactCategoryLabel } from './utils/contact.js';
export { formatDate, formatDateAt, yearOf } from './utils/dates.js';
