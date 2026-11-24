/**
 * Where each picture of a timeline entry's collage stands: a box in percent
 * of the collage's own frame, and its layer.
 *
 * The frame is whatever room the entry gives it — it SHRINKS when the
 * entry's text comes in — so a composition is stated in percentages and the
 * pictures are cropped to their boxes (`cover`): any picture fits any box,
 * and no picture's own shape can move the layout.
 *
 * Never a grid: every composition has boxes of different sizes, set off from
 * one another, some overlapping — the design's scattered prints. There are
 * several per count, and an entry draws one from its own id (and mirrors it
 * on alternate draws), so two neighbours on the rail do not wear the same
 * arrangement while one entry wears the same one on every render.
 */
export interface CollageBox {
	/** Percent of the frame. */
	x: number;
	y: number;
	w: number;
	h: number;
	/** The layer: a higher one overlaps a lower one. */
	z: number;
}

const box = (x: number, y: number, w: number, h: number, z = 1): CollageBox => ({ x, y, w, h, z });

/** The most pictures a collage draws; a row may store more. */
export const COLLAGE_MAX = 4;

export const COLLAGE_COMPOSITIONS: Record<number, readonly (readonly CollageBox[])[]> = {
	1: [[box(0, 0, 74, 100)], [box(14, 0, 62, 100)], [box(0, 8, 58, 92)]],
	2: [
		[box(0, 0, 56, 84), box(48, 32, 52, 68, 2)],
		[box(0, 16, 44, 84), box(48, 0, 52, 72)],
		[box(6, 0, 50, 68), box(40, 40, 60, 60, 2)]
	],
	3: [
		[box(0, 0, 42, 66), box(46, 0, 32, 42), box(36, 38, 64, 62, 2)],
		[box(0, 12, 40, 88), box(44, 0, 56, 50), box(50, 56, 34, 44)],
		[box(0, 0, 34, 48), box(10, 54, 38, 46), box(42, 8, 58, 84, 2)]
	],
	4: [
		// The design's own: a tall print left, a small one beside its top, a
		// small one under it, and the largest standing lower on the right.
		[box(0, 0, 40, 56), box(44, 0, 32, 26), box(12, 60, 28, 40), box(44, 30, 56, 70, 2)],
		[box(0, 0, 32, 44), box(36, 0, 30, 30), box(0, 50, 46, 50), box(50, 34, 50, 66, 2)],
		[box(0, 10, 44, 58), box(48, 0, 52, 40), box(18, 72, 28, 28), box(50, 44, 40, 56, 2)]
	]
};

/** The composition for `count` pictures, drawn from `seed` — the same seed, the same collage. */
export function entryCollage(count: number, seed = 0): CollageBox[] {
	const shown = Math.min(Math.max(Math.trunc(count), 0), COLLAGE_MAX);
	const compositions = COLLAGE_COMPOSITIONS[shown];
	if (!compositions) return [];
	const draw = Math.abs(Math.trunc(seed));
	const composition = compositions[draw % compositions.length];
	const mirrored = Math.floor(draw / compositions.length) % 2 === 1;
	return composition.map((cell) =>
		mirrored ? { ...cell, x: 100 - cell.x - cell.w } : { ...cell }
	);
}
