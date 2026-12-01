import { describe, expect, it } from 'vitest';
import { COLLAGE_COMPOSITIONS, COLLAGE_GAP, COLLAGE_MAX, entryCollage } from './entry-collage.js';

const SEEDS = Array.from({ length: 24 }, (_, index) => index);
const COUNTS = [1, 2, 3, 4];

describe('entryCollage', () => {
	it('draws a box per picture, up to four, and none for none', () => {
		expect(entryCollage(0, 3)).toEqual([]);
		for (const count of COUNTS) expect(entryCollage(count, 5)).toHaveLength(count);
		expect(entryCollage(9, 5)).toHaveLength(COLLAGE_MAX);
	});

	it('keeps every box inside the frame, whichever way it is mirrored', () => {
		for (const count of COUNTS) {
			for (const seed of SEEDS) {
				for (const cell of entryCollage(count, seed)) {
					expect(cell.x).toBeGreaterThanOrEqual(0);
					expect(cell.y).toBeGreaterThanOrEqual(0);
					expect(cell.x + cell.w).toBeLessThanOrEqual(100);
					expect(cell.y + cell.h).toBeLessThanOrEqual(100);
				}
			}
		}
	});

	it('is the same collage for the same entry', () => {
		for (const count of COUNTS) expect(entryCollage(count, 17)).toEqual(entryCollage(count, 17));
	});

	it('two neighbouring entries never wear the same arrangement', () => {
		for (const count of COUNTS) {
			for (const seed of SEEDS) {
				expect(entryCollage(count, seed)).not.toEqual(entryCollage(count, seed + 1));
			}
		}
	});

	it('no print touches or covers another: every pair keeps the gap along some axis, mirrored or not', () => {
		for (const count of COUNTS) {
			for (const seed of SEEDS) {
				const cells = entryCollage(count, seed);
				for (let a = 0; a < cells.length; a++) {
					for (let b = a + 1; b < cells.length; b++) {
						const [one, other] = [cells[a], cells[b]];
						const apartX = Math.max(one.x - (other.x + other.w), other.x - (one.x + one.w));
						const apartY = Math.max(one.y - (other.y + other.h), other.y - (one.y + one.h));
						expect(
							Math.max(apartX, apartY),
							`${count} pictures, seed ${seed}`
						).toBeGreaterThanOrEqual(COLLAGE_GAP);
					}
				}
			}
		}
	});

	it('is never a grid: no picture fills the frame, and no two boxes of one collage are the same size', () => {
		for (const [count, compositions] of Object.entries(COLLAGE_COMPOSITIONS)) {
			for (const composition of compositions) {
				expect(composition).toHaveLength(Number(count));
				const sizes = composition.map((cell) => `${cell.w}x${cell.h}`);
				expect(new Set(sizes).size).toBe(sizes.length);
				for (const cell of composition) expect(cell.w * cell.h).toBeLessThan(100 * 100);
			}
		}
	});
});
