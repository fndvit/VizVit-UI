import { PROJECT_KINDS, type ProjectKind } from './types.js';

/**
 * What /what-we-do shows of the projects, as facts a host's load and a CMS's
 * mirror both need and neither should restate: how many of each kind the
 * page lists, where «See all» leads, and how one newest-first list falls
 * into the page's three groups. Component-free on purpose — `./contract`
 * re-exports it for a `+page.server.ts`.
 */

/**
 * How many projects of each kind the page lists under its heading. The rest
 * are not lost: «See all of our …» leads to the timeline filtered by that
 * kind (`PROJECT_SEE_ALL_HREF`).
 */
export const WHAT_WE_DO_SHOWN = {
	collaboration: 2,
	passion: 4
} as const satisfies Record<ProjectKind, number>;

/**
 * Where «See all of our collaborations / projects» leads: the timeline,
 * filtered by the kind.
 *
 * TODO(merge with feat/redesign-timeline): these two are `timelineHref({ kind })`
 * — that branch adds the owner of the timeline's URL. Spelled here, once,
 * until the two branches meet; nothing else in the package or a host names
 * the path.
 */
export const PROJECT_SEE_ALL_HREF = {
	collaboration: '/timeline?kind=collaboration',
	passion: '/timeline?kind=passion'
} as const satisfies Record<ProjectKind, string>;

/** The page's three groups, each newest first. */
export interface ProjectGroups<P> {
	/** The showcase: the newest project of any kind; null when there is none. */
	latest: P | null;
	collaborations: P[];
	passion: P[];
}

/**
 * One newest-first list of projects as the page's three groups: the newest
 * is the showcase and appears in neither list below it (a project is on the
 * page once), and each kind keeps its first `WHAT_WE_DO_SHOWN[kind]`.
 *
 * The ORDER is the caller's — the website's query sorts by `published_on`,
 * a CMS may sort drafts in — and is kept.
 */
export function projectGroups<P extends { id: number | string; kind: ProjectKind }>(
	projects: readonly P[]
): ProjectGroups<P> {
	const [latest = null, ...rest] = projects;
	const [collaborations, passion] = PROJECT_KINDS.map((kind) =>
		rest.filter((project) => project.kind === kind).slice(0, WHAT_WE_DO_SHOWN[kind])
	);
	return { latest, collaborations: collaborations ?? [], passion: passion ?? [] };
}
