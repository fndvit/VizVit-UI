/**
 * Where the brand's mosaic stands on each page: small CLUSTERS of tiles
 * pinned to the left and right margins, as the design scatters them down a
 * page. Data, so `PageDecor` is one component for every page and the
 * arithmetic is testable where no browser runs.
 *
 * Code, not content — décor carries no fact, so no CMS edits it. A cluster
 * is a `TileMosaic` of a few cells with a fixed seed: the same page draws
 * the same picture on the server and in the browser, every time.
 */

export interface DecorCluster {
	/** Which margin it is pinned to. */
	side: 'left' | 'right';
	/** How far down the page it starts, as a percent of the page's height. */
	top: number;
	cols: number;
	rows: number;
	/** The mosaic's seed — fixed, so the picture is. */
	seed: number;
	/** The share of its cells that draw a tile. */
	density: number;
}

export const PAGE_DECOR_PRESETS = {
	'who-we-are': [
		{ side: 'right', top: 0, cols: 3, rows: 2, seed: 11, density: 0.85 },
		{ side: 'left', top: 5, cols: 1, rows: 1, seed: 12, density: 1 },
		{ side: 'right', top: 19, cols: 2, rows: 1, seed: 13, density: 1 },
		{ side: 'left', top: 32, cols: 2, rows: 1, seed: 14, density: 1 },
		{ side: 'right', top: 38, cols: 3, rows: 2, seed: 15, density: 0.7 },
		{ side: 'left', top: 53, cols: 4, rows: 5, seed: 16, density: 0.7 },
		{ side: 'right', top: 62, cols: 3, rows: 2, seed: 17, density: 0.7 },
		{ side: 'left', top: 82, cols: 1, rows: 2, seed: 18, density: 1 }
	],
	'what-we-do': [
		{ side: 'right', top: 46, cols: 3, rows: 1, seed: 21, density: 1 },
		{ side: 'left', top: 52, cols: 1, rows: 3, seed: 22, density: 1 },
		{ side: 'right', top: 67, cols: 1, rows: 2, seed: 23, density: 1 }
	],
	transparency: [
		{ side: 'right', top: 0, cols: 3, rows: 2, seed: 31, density: 0.8 },
		{ side: 'right', top: 26, cols: 2, rows: 1, seed: 32, density: 1 },
		{ side: 'left', top: 44, cols: 3, rows: 1, seed: 33, density: 1 },
		{ side: 'right', top: 48, cols: 2, rows: 1, seed: 34, density: 1 },
		{ side: 'right', top: 54, cols: 3, rows: 1, seed: 35, density: 1 },
		{ side: 'left', top: 61, cols: 2, rows: 2, seed: 36, density: 0.8 }
	],
	'get-involved': [
		{ side: 'left', top: 4, cols: 2, rows: 1, seed: 41, density: 1 },
		{ side: 'right', top: 38, cols: 1, rows: 3, seed: 42, density: 1 },
		{ side: 'left', top: 56, cols: 3, rows: 2, seed: 43, density: 0.8 }
	],
	timeline: [{ side: 'right', top: 2, cols: 2, rows: 1, seed: 51, density: 1 }],
	project: []
} as const satisfies Record<string, readonly DecorCluster[]>;

export type PageDecorPreset = keyof typeof PAGE_DECOR_PRESETS;
export const PAGE_DECOR_PRESET_NAMES = Object.keys(
	PAGE_DECOR_PRESETS
) as readonly PageDecorPreset[];

/** One page's clusters. */
export function pageDecor(preset: PageDecorPreset): readonly DecorCluster[] {
	return PAGE_DECOR_PRESETS[preset];
}
