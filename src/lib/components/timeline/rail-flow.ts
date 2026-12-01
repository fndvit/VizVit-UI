import type { Motion } from './slide-scroll.js';

/**
 * Where each area of the home timeline stands on its rail, as numbers.
 *
 * The stage shows ONE area open and the others closed to a line each, in the
 * areas' order: the ones before the open one stacked from the top of the
 * rail, the open one right under them, and the ones after it stacked up from
 * the foot of the stage. So a place is a rank from one end or the other —
 * what the stylesheet turns into a `top` — and moving between two steps is
 * every node travelling between two such ranks, on one clock.
 */
export type Place = 'passed' | 'current' | 'upcoming';

export interface AreaRow {
	place: Place;
	/**
	 * The node's rank: counted from the top for a passed area and for the
	 * current one (its own index — the passed ones are above it), counted
	 * from the foot for one still to come (0 is the lowest).
	 */
	row: number;
}

/** The current area for a step that may be out of range: always one of them, the first of none. */
export const openArea = (count: number, active: number): number =>
	Math.min(Math.max(Math.trunc(active) || 0, 0), Math.max(count - 1, 0));

/** Every area's place and rank when `active` is the open one. */
export function areaRows(count: number, active: number): AreaRow[] {
	const open = openArea(count, active);
	return Array.from({ length: Math.max(count, 0) }, (_, index): AreaRow => {
		if (index < open) return { place: 'passed', row: index };
		if (index === open) return { place: 'current', row: index };
		return { place: 'upcoming', row: count - 1 - index };
	});
}

/**
 * The run's slides and the areas: when the splash is a slide of the run
 * (`entry === 'swipe'`) the first area is the SECOND slide. The two
 * directions of the same rule, where the swipe's `slidePositions` lives too.
 */
export const slideOfArea = (area: number, entry: Motion): number =>
	area + (entry === 'swipe' ? 1 : 0);

export const areaOfSlide = (slide: number, entry: Motion, count: number): number =>
	Math.min(count - 1, Math.max(0, slide - (entry === 'swipe' ? 1 : 0)));
