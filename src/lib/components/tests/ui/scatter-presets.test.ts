import { describe, expect, it } from 'vitest';
import {
	SCATTER_COLUMNS,
	SCATTER_PRESETS,
	SCATTER_PRESET_NAMES,
	scatterPlace
} from '../../ui/scatter-presets.js';

describe('the scatter presets', () => {
	it.each(SCATTER_PRESET_NAMES)('%s keeps every place on the grid and never climbs', (preset) => {
		const run = SCATTER_PRESETS[preset];
		expect(run.length).toBeGreaterThan(0);
		for (const place of run) {
			expect(place.col).toBeGreaterThanOrEqual(1);
			expect(place.span).toBeGreaterThanOrEqual(1);
			expect(place.col + place.span - 1).toBeLessThanOrEqual(SCATTER_COLUMNS);
			expect(place.shift).toBeGreaterThanOrEqual(0);
		}
	});

	it.each(SCATTER_PRESET_NAMES)('%s is a scatter — its places do not all line up', (preset) => {
		const run = SCATTER_PRESETS[preset];
		expect(new Set(run.map((place) => place.col)).size).toBeGreaterThan(1);
	});

	it('goes round the run again for a list longer than it', () => {
		const length = SCATTER_PRESETS.trio.length;
		expect(scatterPlace('trio', 0)).toEqual(SCATTER_PRESETS.trio[0]);
		expect(scatterPlace('trio', length)).toEqual(SCATTER_PRESETS.trio[0]);
		expect(scatterPlace('trio', length + 1)).toEqual(SCATTER_PRESETS.trio[1]);
	});
});
