import { describe, expect, it } from 'vitest';
import type { MilestoneCategory } from '../content/types.js';
import { MILESTONE_CATEGORIES, MILESTONE_KINDS } from '../content/types.js';
import { isShapeMarker } from '../components/ui/tile-shapes.js';
import {
	MILESTONE_CATEGORY_MARKER,
	MILESTONE_KIND_COLOR,
	matchesMilestoneFilter,
	matchesTimelineFilter,
	timelineYears
} from './milestones.js';

/**
 * The transparency page filters its timeline in the browser (a deliberate
 * choice: the volume is small). The predicate used to live inside the page's
 * $derived, closing over `data`, so this branching had no test at all.
 */
const milestone = (
	overrides: Partial<{ title: string; body: string | null; category: MilestoneCategory }> = {}
) => ({
	title: 'Obertura del laboratori',
	body: 'Hem obert el laboratori a Barcelona.',
	category: 'lab' as MilestoneCategory,
	...overrides
});

describe('matchesMilestoneFilter', () => {
	const noFilter = { q: '', category: null };

	it('keeps everything when nothing is filtered', () => {
		expect(matchesMilestoneFilter(milestone(), noFilter)).toBe(true);
	});

	it('drops entries in another category', () => {
		expect(matchesMilestoneFilter(milestone(), { q: '', category: 'press' })).toBe(false);
		expect(matchesMilestoneFilter(milestone(), { q: '', category: 'lab' })).toBe(true);
	});

	it('matches a substring of the title, case-insensitively', () => {
		expect(matchesMilestoneFilter(milestone(), { q: 'LABORATORI', category: null })).toBe(true);
		expect(matchesMilestoneFilter(milestone(), { q: 'laborat', category: null })).toBe(true);
	});

	it('matches the body as well as the title', () => {
		expect(matchesMilestoneFilter(milestone(), { q: 'Barcelona', category: null })).toBe(true);
	});

	it('survives a null body', () => {
		expect(
			matchesMilestoneFilter(milestone({ body: null }), { q: 'Barcelona', category: null })
		).toBe(false);
		expect(
			matchesMilestoneFilter(milestone({ body: null }), { q: 'laboratori', category: null })
		).toBe(true);
	});

	it('treats a whitespace-only query as no query', () => {
		// SearchInput trims before reporting, but the URL can carry anything.
		expect(matchesMilestoneFilter(milestone(), { q: '   ', category: null })).toBe(true);
	});

	it('requires both the category and the query to match', () => {
		expect(matchesMilestoneFilter(milestone(), { q: 'laboratori', category: 'press' })).toBe(false);
		expect(matchesMilestoneFilter(milestone(), { q: 'laboratori', category: 'lab' })).toBe(true);
	});

	it('drops an entry matching neither', () => {
		expect(matchesMilestoneFilter(milestone(), { q: 'zzz', category: null })).toBe(false);
	});
});

describe('matchesTimelineFilter', () => {
	const entry = { kind: 'passion' as const, category: 'lab' as const };

	it('keeps everything when nothing is filtered, and matches each axis exactly', () => {
		expect(matchesTimelineFilter(entry, { kind: null, category: null })).toBe(true);
		expect(matchesTimelineFilter(entry, { kind: 'passion', category: null })).toBe(true);
		expect(matchesTimelineFilter(entry, { kind: 'appearance', category: null })).toBe(false);
		expect(matchesTimelineFilter(entry, { kind: 'passion', category: 'tools' })).toBe(false);
		expect(matchesTimelineFilter(entry, { kind: 'passion', category: 'lab' })).toBe(true);
	});

	it('an entry with no kind fails any kind chip, and passes none', () => {
		const plain = { kind: null, category: 'foundation' as const };
		expect(matchesTimelineFilter(plain, { kind: 'collaboration', category: null })).toBe(false);
		expect(matchesTimelineFilter({ category: 'foundation' }, { kind: null, category: null })).toBe(
			true
		);
	});
});

describe('timelineYears', () => {
	const at = (id: number, occurredOn: string) => ({ id, occurredOn });

	it('sorts newest first, bands by year and alternates sides down the whole rail', () => {
		const years = timelineYears([
			at(1, '2024-02-12'),
			at(2, '2025-06-03'),
			at(3, '2026-01-20'),
			at(4, '2026-04-08')
		]);

		expect(years.map((group) => group.year)).toEqual(['2026', '2025', '2024']);
		expect(
			years.flatMap((group) => group.entries.map((entry) => [entry.milestone.id, entry.side]))
		).toEqual([
			[4, 'left'],
			[3, 'right'],
			[2, 'left'],
			[1, 'right']
		]);
	});

	it('keeps the given order for entries of one day, and answers nothing for nothing', () => {
		const years = timelineYears([at(1, '2026-04-08'), at(2, '2026-04-08')]);
		expect(years[0]?.entries.map((entry) => entry.milestone.id)).toEqual([1, 2]);
		expect(timelineYears([])).toEqual([]);
	});
});

describe('the rail’s two maps', () => {
	it('give every kind a colour token and every category a marker that exists', () => {
		for (const kind of MILESTONE_KINDS) {
			expect(MILESTONE_KIND_COLOR[kind]).toMatch(/^var\(--color-[a-z]+\)$/);
		}
		for (const category of MILESTONE_CATEGORIES) {
			expect(isShapeMarker(MILESTONE_CATEGORY_MARKER[category])).toBe(true);
		}
	});
});
