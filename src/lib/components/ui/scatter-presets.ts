/**
 * Where `Scatter` puts the items of a list: the design's off-grid,
 * staggered placement, as data. A preset is a short run of PLACES on a
 * twelve-column grid — which column an item starts on, how many it spans,
 * and how far down it is nudged — and a list longer than the run goes round
 * it again, so no count is left without a place.
 *
 * Code, not content: a position is the design's decision about a section,
 * not a fact an editor keeps per row (the one canvas that stores positions
 * is the team's, which has its own component). Data rather than CSS
 * `:nth-child` rules so the arithmetic is testable where no browser runs.
 */

/** The grid every preset is drawn on. */
export const SCATTER_COLUMNS = 12;

export interface ScatterPlace {
	/** The column the item starts on, 1-based. */
	col: number;
	/** How many columns it spans. */
	span: number;
	/** How far down it is nudged, in rem — the stagger. Never negative: an item never climbs into the row above. */
	shift: number;
}

export const SCATTER_PRESETS = {
	/** Three points, as the mission's: left, far right 67px lower, the third between them on the row below. */
	trio: [
		{ col: 2, span: 4, shift: 0 },
		{ col: 8, span: 4, shift: 4.2 },
		{ col: 5, span: 4, shift: 0.5 }
	],
	/** Five blocks, as the services': one high on the right, then two rows of two, each pair stepped. */
	quintet: [
		{ col: 8, span: 4, shift: 0 },
		{ col: 4, span: 4, shift: 1 },
		{ col: 8, span: 4, shift: 1.5 },
		{ col: 5, span: 4, shift: 1 },
		{ col: 9, span: 4, shift: 1 }
	],
	/** A run of six for a list of people, as the board's: one alone on top, then three stepped down to the right and back, then two. */
	cast: [
		{ col: 6, span: 4, shift: 0 },
		{ col: 1, span: 4, shift: 0 },
		{ col: 5, span: 4, shift: 6 },
		{ col: 9, span: 4, shift: 3 },
		{ col: 3, span: 4, shift: 2.5 },
		{ col: 8, span: 4, shift: 0 }
	],
	/** Four picture tiles, as the passion projects': a low one, a middle one, a tall one right, one beneath it. */
	tiles: [
		{ col: 1, span: 4, shift: 6 },
		{ col: 5, span: 3, shift: 3 },
		{ col: 8, span: 4, shift: 0 },
		{ col: 9, span: 4, shift: 1 }
	]
} as const satisfies Record<string, readonly ScatterPlace[]>;

export type ScatterPreset = keyof typeof SCATTER_PRESETS;
export const SCATTER_PRESET_NAMES = Object.keys(SCATTER_PRESETS) as readonly ScatterPreset[];

/** The place of the item at `index` — the preset's run, taken round again past its end. */
export function scatterPlace(preset: ScatterPreset, index: number): ScatterPlace {
	const run: readonly ScatterPlace[] = SCATTER_PRESETS[preset];
	return run[index % run.length] as ScatterPlace;
}
