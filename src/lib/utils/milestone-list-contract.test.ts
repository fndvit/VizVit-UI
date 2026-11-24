import { describe, expect, it } from 'vitest';
import {
	MILESTONE_LIST_PARAMS,
	TIMELINE_PARAMS,
	TIMELINE_PATH,
	TRANSPARENCY_PATH,
	timelineHref,
	transparencyHref
} from './milestone-list-contract.js';

describe('transparencyHref', () => {
	it('writes only the filters that are set, on the contract path or the base it is given', () => {
		expect(transparencyHref({})).toBe(TRANSPARENCY_PATH);
		expect(transparencyHref({ category: 'lab' })).toBe('/transparency?category=lab');
		expect(transparencyHref({ q: 'aigua', category: null })).toBe('/transparency?q=aigua');
		expect(transparencyHref({ category: 'tools' }, '/historia')).toBe('/historia?category=tools');
	});

	it('names the params a host query schema must read', () => {
		const url = new URL(transparencyHref({ q: 'x', category: 'lab' }), 'https://a.invalid');
		expect([...url.searchParams.keys()].sort()).toEqual([...MILESTONE_LIST_PARAMS].sort());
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
