import { shapeMarkerParts, type MarkerTone, type ShapeMarkerName } from '../ui/tile-shapes.js';

/**
 * The tile a portrait stands on: one shape of the mosaic, in its hue, over a
 * ground of another, turned by quarter turns — the two-colour squares behind
 * the team's cut-out photos.
 *
 * It is DRAWN FROM THE MEMBER, not stored: the design's tiles are the
 * mosaic's own randomness, so a row with no `tile` still gets one, and the
 * same one on the server, in the browser and on every visit (the seed is the
 * row's slug — `TileMosaic`'s rule: a picture that hydration never repaints).
 * A stored `tile` fixes the shape and its hue; the ground and the turn are
 * still drawn from the seed.
 */
export const PORTRAIT_GROUNDS = ['cream', 'navy', 'magenta', 'deep'] as const;
export type PortraitGround = (typeof PORTRAIT_GROUNDS)[number];

export interface PortraitTile {
	marker: ShapeMarkerName;
	ground: PortraitGround;
	turn: 0 | 1 | 2 | 3;
}

/** The compositions an unassigned portrait is drawn from — the design's seven, and two more of the family. */
export const PORTRAIT_COMPOSITIONS: readonly Pick<PortraitTile, 'marker' | 'ground'>[] = [
	{ marker: 'quarter-magenta', ground: 'cream' },
	{ marker: 'quarter-navy', ground: 'magenta' },
	{ marker: 'quarter-navy', ground: 'cream' },
	{ marker: 'triangle-navy', ground: 'cream' },
	{ marker: 'triangle-navy', ground: 'deep' },
	{ marker: 'triangle-navy', ground: 'magenta' },
	{ marker: 'hatch-navy', ground: 'cream' },
	{ marker: 'quarter-cream', ground: 'navy' },
	{ marker: 'triangle-magenta', ground: 'navy' }
];

/** The grounds a hue reads on — never its own. */
const GROUNDS_FOR: Record<MarkerTone, readonly PortraitGround[]> = {
	navy: ['cream', 'magenta', 'deep'],
	magenta: ['cream', 'navy'],
	cream: ['navy', 'magenta']
};

/** FNV-1a, 32 bits: enough of a hash for a picture, and small enough to own. */
function hash(seed: string): number {
	let h = 0x811c9dc5;
	for (let i = 0; i < seed.length; i++) {
		h ^= seed.charCodeAt(i);
		h = Math.imul(h, 0x01000193);
	}
	return h >>> 0;
}

export function portraitTile(seed: string, stored?: ShapeMarkerName | null): PortraitTile {
	const h = hash(seed);
	const turn = ((h >>> 8) % 4) as PortraitTile['turn'];
	if (stored) {
		const grounds = GROUNDS_FOR[shapeMarkerParts(stored).tone];
		return { marker: stored, ground: grounds[h % grounds.length], turn };
	}
	return { ...PORTRAIT_COMPOSITIONS[h % PORTRAIT_COMPOSITIONS.length], turn };
}

/**
 * A quote as the pieces its bubble reveals one after another: words, with
 * the spaces between them kept as pieces of their own, so joining them is
 * the quote again. `Intl.Segmenter` where there is one — a text with no
 * spaces (Japanese, in the design) still arrives piece by piece.
 */
export function quotePieces(text: string): string[] {
	if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
		return Array.from(new Intl.Segmenter(undefined, { granularity: 'word' }).segment(text)).map(
			(piece) => piece.segment
		);
	}
	return text.split(/(\s+)/).filter((piece) => piece !== '');
}
