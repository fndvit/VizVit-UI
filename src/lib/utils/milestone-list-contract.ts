import { buildQueryString } from './paths.js';

/**
 * The params the milestone history travelled as while it lived on
 * /transparency: a search and a category. The list moved to /timeline (its
 * contract is below) and the search went with the move, so nothing WRITES
 * these any more — there is no `transparencyHref`. They stay named because a
 * host still READS them: fndvit-website redirects an old
 * `/transparency?category=…&q=…` link to /timeline, carrying the category.
 */
export const MILESTONE_LIST_PARAMS = ['q', 'category'] as const;

/** /transparency's path, which a host's localized router prefixes. */
export const TRANSPARENCY_PATH = '/transparency';

/**
 * The /timeline page's URL contract — the full history's home: the three
 * params it travels as, and the one builder every link to it goes through.
 *
 * - `kind`: the chip (`MILESTONE_KINDS`).
 * - `category`: the AREA (`MILESTONE_CATEGORIES`) — what the home page's and
 *   the transparency page's «To our … timeline» links carry. No chip offers
 *   it; a deep link sets it and the page shows it as a filter to clear.
 * - `format`: `expanded` (the default, never written) or `short`.
 *
 * The read side is the host's (fndvit-website's `timelineQuerySchema`).
 */
export const TIMELINE_PARAMS = ['kind', 'category', 'format'] as const;

/** The page's path, which a host's localized router prefixes. */
export const TIMELINE_PATH = '/timeline';

/** How the rail prints an entry: everything, or date and title only. */
export const TIMELINE_FORMATS = ['expanded', 'short'] as const;
export type TimelineFormat = (typeof TIMELINE_FORMATS)[number];

/** The format a URL without the param means — and so the one never written into it. */
export const TIMELINE_DEFAULT_FORMAT: TimelineFormat = 'expanded';

export interface TimelineFilters {
	kind?: string | null;
	category?: string | null;
	format?: string | null;
}

/**
 * A link to the timeline, filtered. `base` is the path to append to — the
 * contract's own by default; the home page passes the editable
 * `common_seeAllHref`, so its area links and its «see all» agree.
 */
export function timelineHref(filters: TimelineFilters, base = TIMELINE_PATH): string {
	return `${base}${buildQueryString({
		kind: filters.kind ?? null,
		category: filters.category ?? null,
		format: filters.format && filters.format !== TIMELINE_DEFAULT_FORMAT ? filters.format : null
	})}`;
}
