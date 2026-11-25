import { describe, expect, it } from 'vitest';
import { areaOfSlide, areaRows, openArea, slideOfArea } from './rail-flow.js';

describe('areaRows', () => {
	it('one area is open, the ones before it are passed and the ones after are to come', () => {
		for (const count of [1, 2, 3, 5]) {
			for (let active = 0; active < count; active++) {
				const rows = areaRows(count, active);
				expect(rows).toHaveLength(count);
				expect(rows.filter((row) => row.place === 'current')).toHaveLength(1);
				expect(rows.map((row) => row.place)).toEqual(
					Array.from({ length: count }, (_, index) =>
						index < active ? 'passed' : index === active ? 'current' : 'upcoming'
					)
				);
			}
		}
	});

	it("ranks from the top down to the open one, and from the foot up after it — in the areas' order", () => {
		expect(areaRows(3, 0)).toEqual([
			{ place: 'current', row: 0 },
			{ place: 'upcoming', row: 1 },
			{ place: 'upcoming', row: 0 }
		]);
		expect(areaRows(3, 1)).toEqual([
			{ place: 'passed', row: 0 },
			{ place: 'current', row: 1 },
			{ place: 'upcoming', row: 0 }
		]);
		expect(areaRows(3, 2)).toEqual([
			{ place: 'passed', row: 0 },
			{ place: 'passed', row: 1 },
			{ place: 'current', row: 2 }
		]);
	});

	it('an area keeps its top rank whether it is passed or open: opening the next one moves nothing above it', () => {
		for (let active = 1; active < 5; active++) {
			const before = areaRows(5, active - 1);
			const after = areaRows(5, active);
			for (let index = 0; index < active; index++) {
				expect(after[index]!.row).toBe(index);
				if (index < active - 1) expect(before[index]).toEqual(after[index]);
			}
		}
	});

	it('a step out of range opens the nearest area; no areas, no rows', () => {
		expect(openArea(3, -2)).toBe(0);
		expect(openArea(3, 9)).toBe(2);
		expect(openArea(3, Number.NaN)).toBe(0);
		expect(openArea(0, 4)).toBe(0);
		expect(areaRows(0, 0)).toEqual([]);
		expect(areaRows(3, 9).map((row) => row.place)).toEqual(['passed', 'passed', 'current']);
	});
});

describe('the run and the areas', () => {
	it('offsets by the splash only when the splash is a slide of the run', () => {
		expect(slideOfArea(0, 'swipe')).toBe(1);
		expect(slideOfArea(0, 'scroll')).toBe(0);
		expect(areaOfSlide(1, 'swipe', 3)).toBe(0);
		expect(areaOfSlide(0, 'swipe', 3)).toBe(0);
		expect(areaOfSlide(5, 'scroll', 3)).toBe(2);
	});
});
