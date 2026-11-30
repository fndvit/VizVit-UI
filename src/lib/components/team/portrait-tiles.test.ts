import { describe, expect, it } from 'vitest';
import { SHAPE_MARKERS, shapeMarkerParts } from '../ui/tile-shapes.js';
import {
	PORTRAIT_COMPOSITIONS,
	PORTRAIT_GROUNDS,
	portraitTile,
	quotePieces
} from './portrait-tiles.js';

const SLUGS = ['anton', 'laia', 'xaquin', 'aleix', 'pol', 'karma', 'judit', 'a', '', 'maria-jesus'];

describe('portraitTile', () => {
	it('draws the same tile for the same member, every time', () => {
		for (const slug of SLUGS) expect(portraitTile(slug)).toEqual(portraitTile(slug));
	});

	it('an unassigned member gets one of the compositions, turned by quarter turns', () => {
		for (const slug of SLUGS) {
			const tile = portraitTile(slug);
			expect(PORTRAIT_COMPOSITIONS).toContainEqual({ marker: tile.marker, ground: tile.ground });
			expect([0, 1, 2, 3]).toContain(tile.turn);
		}
	});

	it('does not give every member the same tile', () => {
		const drawn = new Set(SLUGS.map((slug) => JSON.stringify(portraitTile(slug))));
		expect(drawn.size).toBeGreaterThan(3);
	});

	it("a stored tile keeps its shape and hue, on a ground that is never the hue's own", () => {
		for (const marker of SHAPE_MARKERS) {
			for (const slug of SLUGS) {
				const tile = portraitTile(slug, marker);
				expect(tile.marker).toBe(marker);
				expect(PORTRAIT_GROUNDS).toContain(tile.ground);
				expect(tile.ground).not.toBe(shapeMarkerParts(marker).tone);
			}
		}
	});

	it('no composition draws a hue on itself', () => {
		for (const { marker, ground } of PORTRAIT_COMPOSITIONS) {
			expect(ground).not.toBe(shapeMarkerParts(marker).tone);
		}
	});
});

describe('quotePieces', () => {
	it.each([
		'Les dades públiques són de tothom.',
		'なぜコンピュータが日本に行ったのですか？',
		'',
		' a  b '
	])('the pieces join back into the quote: %j', (quote) => {
		expect(quotePieces(quote).join('')).toBe(quote);
	});

	it('a sentence arrives in more than one piece, with or without spaces', () => {
		expect(quotePieces('Les dades són de tothom.').length).toBeGreaterThan(4);
		expect(quotePieces('なぜコンピュータが日本に行ったのですか？').length).toBeGreaterThan(2);
	});
});
