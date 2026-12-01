import { describe, expect, it } from 'vitest';
import {
	PAGE_DECOR_PRESETS,
	PAGE_DECOR_PRESET_NAMES,
	pageDecor
} from '../../ui/page-decor-presets.js';

describe('the page décor presets', () => {
	it.each(PAGE_DECOR_PRESET_NAMES)('%s places every cluster on the page', (preset) => {
		expect(Array.isArray(pageDecor(preset))).toBe(true);
		for (const cluster of pageDecor(preset)) {
			expect(['left', 'right']).toContain(cluster.side);
			expect(cluster.top).toBeGreaterThanOrEqual(0);
			expect(cluster.top).toBeLessThan(100);
			expect(cluster.cols).toBeGreaterThanOrEqual(1);
			expect(cluster.rows).toBeGreaterThanOrEqual(1);
			expect(cluster.density).toBeGreaterThan(0);
			expect(cluster.density).toBeLessThanOrEqual(1);
		}
	});

	it('gives every cluster of every page its own seed — the seed is its identity', () => {
		// PageDecor keys its clusters by seed, and TileMosaic keys its hatch
		// pattern's id by it: two clusters sharing one would share both.
		const seeds = Object.values(PAGE_DECOR_PRESETS).flatMap((clusters) =>
			clusters.map((cluster) => cluster.seed)
		);
		expect(seeds.length).toBeGreaterThan(10);
		expect(new Set(seeds).size).toBe(seeds.length);
	});

	it('knows the pages the design decorates', () => {
		expect(PAGE_DECOR_PRESET_NAMES).toEqual(
			expect.arrayContaining(['who-we-are', 'what-we-do', 'transparency', 'get-involved'])
		);
	});
});
