import { describe, expect, it } from 'vitest';
import {
	MARKER_SHAPES,
	MARKER_TONES,
	SHAPE_MARKERS,
	TILE_KINDS,
	TILE_UNIT,
	isShapeMarker,
	markerTile,
	shapeMarkerParts,
	tileShape,
	tileTurn
} from '../../ui/tile-shapes.js';

describe('the tile geometry', () => {
	it('draws every kind inside its own cell, wherever the cell is', () => {
		for (const kind of TILE_KINDS) {
			const shape = tileShape(kind, 300, 200);
			if (shape.tag === 'rect') {
				expect([shape.x, shape.y, shape.size]).toEqual([300, 200, TILE_UNIT]);
			} else if (shape.tag === 'circle') {
				expect([shape.cx, shape.cy, shape.r]).toEqual([350, 250, 50]);
			} else {
				const numbers = [...shape.d.matchAll(/^M(\d+) (\d+)/g)].flatMap(([, x, y]) => [
					Number(x),
					Number(y)
				]);
				expect(numbers[0]).toBe(300);
				expect(numbers[1]).toBeGreaterThanOrEqual(200);
				expect(numbers[1]).toBeLessThanOrEqual(300);
			}
		}
	});

	it('keeps the spellings the mosaic has always drawn', () => {
		// The page tests hold a read-only render byte-identical: the leaf was
		// extracted from TileMosaic's markup and may not redraw it.
		expect(tileShape('quarter', 100, 200)).toEqual({
			tag: 'path',
			d: 'M100 200 h100 A100 100 0 0 1 100 300 Z'
		});
		expect(tileShape('half', 100, 200)).toEqual({
			tag: 'path',
			d: 'M100 250 A50 50 0 0 1 200 250 Z'
		});
		expect(tileShape('triangle', 100, 200)).toEqual({ tag: 'path', d: 'M100 200 h100 v100 Z' });
		expect(tileShape('hatched')).toEqual({ tag: 'rect', x: 0, y: 0, size: 100, hatched: true });
	});

	it('turns a tile about its own centre, and says nothing for no turn', () => {
		expect(tileTurn(0, 100, 200)).toBe('');
		expect(tileTurn(1, 100, 200)).toBe('rotate(90 150 250)');
		expect(tileTurn(3)).toBe('rotate(270 50 50)');
	});
});

describe('the marker vocabulary', () => {
	it('names every shape in every tone, once, shape first', () => {
		expect(SHAPE_MARKERS).toHaveLength(MARKER_SHAPES.length * MARKER_TONES.length);
		expect(new Set(SHAPE_MARKERS).size).toBe(SHAPE_MARKERS.length);
		expect(SHAPE_MARKERS.slice(0, 4)).toEqual([
			'square-navy',
			'square-magenta',
			'square-cream',
			'quarter-navy'
		]);
	});

	it('splits a name back into the halves it was made of', () => {
		for (const marker of SHAPE_MARKERS) {
			const { shape, tone } = shapeMarkerParts(marker);
			expect(MARKER_SHAPES).toContain(shape);
			expect(MARKER_TONES).toContain(tone);
			expect(`${shape}-${tone}`).toBe(marker);
		}
	});

	it('refuses what is not a marker — a stored value is checked, not trusted', () => {
		expect(isShapeMarker('disc-cream')).toBe(true);
		expect(isShapeMarker('half-navy')).toBe(false);
		expect(isShapeMarker('disc')).toBe(false);
		expect(isShapeMarker(null)).toBe(false);
	});

	it('draws every marker shape as a tile the mosaic has', () => {
		for (const shape of MARKER_SHAPES) expect(TILE_KINDS).toContain(markerTile(shape));
		expect(markerTile('hatch')).toBe('hatched');
	});
});
