import { describe, expect, it } from 'vitest';
import {
	MILESTONE_LIST_PARAMS,
	TIMELINE_PARAMS,
	TIMELINE_PATH,
	TRANSPARENCY_PATH,
	timelineHref
} from './milestone-list-contract.js';

describe('the retired transparency list', () => {
	it('keeps naming the two params an old link carries, for the host that redirects them', () => {
		expect(TRANSPARENCY_PATH).toBe('/transparency');
		expect([...MILESTONE_LIST_PARAMS]).toEqual(['q', 'category']);
	});
});

describe('timelineHref', () => {
	it('writes only the filters that are set, on the contract path or the base it is given', () => {
		expect(timelineHref({})).toBe(TIMELINE_PATH);
		expect(timelineHref({ kind: 'passion' })).toBe('/timeline?kind=passion');
		expect(timelineHref({ kind: null, category: 'lab' })).toBe('/timeline?category=lab');
		expect(timelineHref({ category: 'tools' }, '/historia')).toBe('/historia?category=tools');
	});

	it('never writes the default format, so the bare path IS the expanded rail', () => {
		expect(timelineHref({ format: 'expanded' })).toBe('/timeline');
		expect(timelineHref({ kind: 'appearance', format: 'short' })).toBe(
			'/timeline?kind=appearance&format=short'
		);
	});

	it('names the params a host query schema must read', () => {
		const url = new URL(
			timelineHref({ kind: 'passion', category: 'lab', format: 'short' }),
			'https://a.invalid'
		);
		expect([...url.searchParams.keys()].sort()).toEqual([...TIMELINE_PARAMS].sort());
	});
});
