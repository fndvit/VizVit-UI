import type { EditDescriptor } from '../edit/types.js';
import type { PictureData } from './types.js';

/**
 * Page copy: the editorial blocks of a static page, stored per page and
 * section key in the website's `page_content` table. This module is the
 * only declaration of which keys each page has — the website's `seed.sql`
 * supplies their text and its repository integration test asserts the two
 * agree, so a renamed or dropped row fails that suite instead of silently
 * rendering nothing. vit-brain's `page-copy-keys.test.ts` pins the same set
 * against the live table from the other side.
 *
 * It lived in fndvit-website's `schemas/page-copy.ts` and was restated in
 * vit-brain's `mirror.ts` (with the FORMAT each block edits in — that half
 * stays in brain, ADR-0019). Now that the page modules render from this
 * package, the keys a page reads are the package's fact: a module indexes
 * `copy.hero_title`, so the tuple that makes that compile has to live beside
 * it. Component-free on purpose — `./contract` re-exports it for a host's
 * `+page.server.ts` and a CMS's producer alike.
 *
 * UI chrome (labels, buttons, error messages) is not page copy: it lives in
 * `UiMessages` and ships with the build.
 */

export const PAGE_COPY_KEYS = {
	home: [
		'hero_title',
		'hero_subtitle',
		'weeklies_heading',
		'weeklies_intro',
		'know_more_heading',
		'know_more_intro'
	],
	'what-we-do': [
		'latest_heading',
		'collaborations_heading',
		'collaborations_intro',
		'passion_heading',
		'passion_intro'
	],
	'who-we-are': [
		'team_heading',
		'team_intro',
		'board_heading',
		'board_intro',
		'collaborators_heading'
	],
	weeklies: ['intro'],
	// /get-involved and its /get-involved/contact sub-page share one page id:
	// the contact form moved out of the page, its two blocks did not move out
	// of the page's copy (the `contact_*` rows are the ones it always had).
	'get-involved': [
		'services_heading',
		'services_intro',
		'support_heading',
		'support_body',
		'careers_heading',
		'careers_intro',
		'contact_heading',
		'contact_intro'
	],
	// /transparency's four bands: the mission, the three areas, the statutes
	// and the financial reports. The milestone history it used to head lives
	// on /timeline now, so `heading` and `intro` became the mission's.
	transparency: [
		'mission_heading',
		'mission_intro',
		'areas_intro',
		'statutes_heading',
		'statutes_body',
		'reports_heading',
		'reports_intro'
	],
	// The /timeline page's own heading («What have we been up to?»). Its chips
	// and its format switch are interface wording (`UiMessages`), not copy.
	timeline: ['heading'],
	legal: ['heading', 'body']
} as const satisfies Record<string, readonly string[]>;

/** A page that has editorial copy. Matches the `page_content.page` column. */
export type PageId = keyof typeof PAGE_COPY_KEYS;

/** The section keys declared for one page. */
export type CopyKey<P extends PageId> = (typeof PAGE_COPY_KEYS)[P][number];

/**
 * One page's copy, one locale already applied. Every declared key is present:
 * a row missing from the database resolves to an empty string rather than
 * `undefined`.
 *
 * The page modules do NOT guard for that empty string. It is not a state the
 * site is meant to render around — the website's repository integration test
 * asserts that every declared key resolves to non-empty copy, so a dropped or
 * renamed row fails the suite. Guarding at the render site instead puts the
 * decision back at every call site, which is what the assertion exists to
 * avoid (the same answer `CopyIntro` gives).
 */
export type PageCopy<P extends PageId> = Record<CopyKey<P>, string>;

/**
 * How a page module asks for one copy block's edit descriptor: by the key it
 * renders, so a module cannot name a block its page does not declare. A
 * read-only host passes nothing; a CMS answers with a `page-copy` ref for the
 * locale being edited (vit-brain's `pageCopyEditor`), or `undefined` to leave
 * one block alone.
 */
export type CopyEditFor<P extends PageId> = (key: CopyKey<P>) => EditDescriptor | undefined;

/**
 * Page media: the pictures that belong to a PAGE rather than to a record —
 * the photos beside the collaborators on /who-we-are, the gallery on
 * /get-involved. Stored per page and slot key in the website's `page_media`
 * table, one row per slot holding a list of pictures (the shape an area's
 * collage already has, `PictureData`).
 *
 * Edit-only, exactly like page copy: which slots a page has is code, so this
 * tuple is their only declaration. The website seeds one empty row per slot
 * by migration and its repository answers every declared slot (a missing row
 * is an empty list); a CMS updates a slot's row and never creates one. Only
 * the pages that have a slot are listed — unlike copy, most have none.
 */
export const PAGE_MEDIA_KEYS = {
	'who-we-are': ['collaborators'],
	'get-involved': ['gallery']
} as const satisfies Partial<Record<PageId, readonly string[]>>;

/** A page that has picture slots. Matches the `page_media.page` column. */
export type MediaPageId = keyof typeof PAGE_MEDIA_KEYS;

/** The slot keys declared for one page. Matches `page_media.slot_key`. */
export type MediaKey<P extends MediaPageId> = (typeof PAGE_MEDIA_KEYS)[P][number];

/**
 * One page's pictures, one locale already applied (a picture's `label` is
 * localized in the store). Every declared slot is present: a row missing
 * from the database, or one nobody has filled yet, is an empty list — which,
 * unlike an empty copy block, IS a state a page renders around (no collage).
 */
export type PageMedia<P extends MediaPageId> = Record<MediaKey<P>, PictureData[]>;

/**
 * Page items: the lists of small blocks an editor adds to, reorders and
 * removes — the mission points on /transparency, the services on
 * /get-involved, each page's call-to-action links. Stored in the website's
 * `page_items` table, one row per item (`PageItemData`), filed under a page
 * and a section.
 *
 * The ROWS are an editor's; the SECTIONS are code, because a section is a
 * place a page module renders a list — so this tuple is their only
 * declaration, and a host's repository takes `(page, section)` from it.
 */
export const PAGE_ITEM_SECTIONS = {
	// Each band of /transparency that ends in a link owns its links: «Read
	// statutes» stands under the statutes and «GitHub repository» under the
	// financial reports, two places on the page — so two sections, not one
	// `actions` list a module would have to split by position.
	transparency: ['mission', 'statutes', 'reports'],
	'get-involved': ['services', 'actions']
} as const satisfies Partial<Record<PageId, readonly string[]>>;

/** A page that has item lists. Matches the `page_items.page` column. */
export type ItemPageId = keyof typeof PAGE_ITEM_SECTIONS;

/** The sections declared for one page. Matches `page_items.section`. */
export type ItemSection<P extends ItemPageId> = (typeof PAGE_ITEM_SECTIONS)[P][number];
