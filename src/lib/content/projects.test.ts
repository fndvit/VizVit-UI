import { describe, expect, it } from 'vitest';
import { PROJECT_SEE_ALL_HREF, WHAT_WE_DO_SHOWN, projectGroups } from './projects.js';
import { PROJECT_KINDS, type ProjectKind } from './types.js';

const project = (id: number, kind: ProjectKind) => ({ id, kind });

describe('projectGroups', () => {
	it('answers three empty groups for no projects', () => {
		expect(projectGroups([])).toEqual({ latest: null, collaborations: [], passion: [] });
	});

	it('takes the first as the showcase and lists it in neither group', () => {
		const groups = projectGroups([
			project(1, 'collaboration'),
			project(2, 'collaboration'),
			project(3, 'passion')
		]);

		expect(groups.latest).toEqual(project(1, 'collaboration'));
		expect(groups.collaborations.map((p) => p.id)).toEqual([2]);
		expect(groups.passion.map((p) => p.id)).toEqual([3]);
	});

	it('keeps the given order and stops each kind at its shown count', () => {
		const many = [
			project(0, 'passion'),
			...Array.from({ length: 6 }, (_, i) => project(10 + i, 'collaboration')),
			...Array.from({ length: 6 }, (_, i) => project(20 + i, 'passion'))
		];
		const groups = projectGroups(many);

		expect(groups.collaborations.map((p) => p.id)).toEqual([10, 11]);
		expect(groups.passion.map((p) => p.id)).toEqual([20, 21, 22, 23]);
		expect(groups.collaborations).toHaveLength(WHAT_WE_DO_SHOWN.collaboration);
		expect(groups.passion).toHaveLength(WHAT_WE_DO_SHOWN.passion);
	});
});

describe('PROJECT_SEE_ALL_HREF', () => {
	it.each(PROJECT_KINDS)('leads %s to the timeline filtered by that kind', (kind) => {
		const url = new URL(PROJECT_SEE_ALL_HREF[kind], 'https://example.org');

		expect(url.pathname).toBe('/timeline');
		expect(url.searchParams.get('kind')).toBe(kind);
	});
});
