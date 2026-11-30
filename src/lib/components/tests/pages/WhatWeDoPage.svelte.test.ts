import { describe, expect, it } from 'vitest';
import { PROJECT_SEE_ALL_HREF } from '../../../content/projects.js';
import type { ProjectCardData } from '../../../content/types.js';
import { samplePageCopy, sampleProject } from '../../../fixtures.js';
import WhatWeDoPage from '../../pages/WhatWeDoPage.svelte';
import {
	AFFORDANCES,
	copyEditFor,
	fullAdapter,
	host,
	labelOf,
	messageEdit,
	mountPage,
	rowSpy,
	textOf
} from './helpers.js';

const content = samplePageCopy('what-we-do');
const latest = sampleProject;
const collaborations = [{ ...sampleProject, id: 2, slug: 'dos', title: 'Dos' }];
const passion = [
	{ ...sampleProject, id: 3, slug: 'tres', title: 'Tres', kind: 'passion' as const },
	{ ...sampleProject, id: 4, slug: 'quatre', title: 'Quatre', kind: 'passion' as const }
];
const props = { content, latest, collaborations, passion };

describe('WhatWeDoPage, read-only', () => {
	it('titles itself from the nav key and renders the showcase and the two groups', async () => {
		const { container } = mountPage(WhatWeDoPage, { props });
		const page = host(container);

		await expect.poll(() => document.title).toBe('Què fem — ViT');
		expect(textOf(page, 'h1')).toEqual(['Què fem']);
		expect(textOf(page, 'h2')).toEqual([
			content.latest_heading,
			content.collaborations_heading,
			content.passion_heading
		]);
		expect(page.querySelectorAll('.latest article.showcase')).toHaveLength(1);
		expect(page.querySelectorAll('.stack > article.feature')).toHaveLength(collaborations.length);
		expect(page.querySelectorAll('.tiles li > article.tile')).toHaveLength(passion.length);
	});

	it('alternates the side the collaborations’ words stand on', () => {
		const two = [collaborations[0], { ...sampleProject, id: 5, slug: 'cinc', title: 'Cinc' }];
		const { container } = mountPage(WhatWeDoPage, { props: { ...props, collaborations: two } });

		expect(
			[...host(container).querySelectorAll('.stack > article')].map((article) =>
				article.classList.contains('text-right') ? 'right' : 'left'
			)
		).toEqual(['right', 'left']);
	});

	it('both bands carry a travelling title — a hidden second drawing of each heading', () => {
		const { container } = mountPage(WhatWeDoPage, { props });
		const page = host(container);
		const travellers = [...page.querySelectorAll('.sticky-section .traveller')];

		expect(travellers.map((one) => one.getAttribute('aria-hidden'))).toEqual(['true', 'true']);
		expect(travellers.map((one) => one.getAttribute('data-label'))).toEqual([
			content.collaborations_heading,
			content.passion_heading
		]);
		// One heading each: the travellers are not headings.
		expect(page.querySelectorAll('#collaborations-heading, #passion-heading')).toHaveLength(2);
	});

	it('leads «See all» under each band to the timeline filtered by the kind', () => {
		const { container } = mountPage(WhatWeDoPage, { props });
		const seeAll = [...host(container).querySelectorAll('.see-all a')].map((a) =>
			a.getAttribute('href')
		);

		expect(seeAll).toEqual([PROJECT_SEE_ALL_HREF.collaboration, PROJECT_SEE_ALL_HREF.passion]);
	});

	it('gives each passion tile the next title placement in turn', () => {
		const { container } = mountPage(WhatWeDoPage, { props });

		expect(
			[...host(container).querySelectorAll('.tiles article')].map((article) =>
				[...article.classList].find((name) => name.startsWith('title-'))
			)
		).toEqual(['title-left', 'title-below']);
	});

	it('draws the page’s margin décor, hidden from assistive technology', () => {
		const { container } = mountPage(WhatWeDoPage, { props });
		const decor = host(container).querySelector('.page-decor');

		expect(decor?.getAttribute('data-preset')).toBe('what-we-do');
		expect(decor?.getAttribute('aria-hidden')).toBe('true');
	});

	it('drops the showcase band when there is no latest project', () => {
		const { container } = mountPage(WhatWeDoPage, { props: { ...props, latest: null } });

		expect(host(container).querySelector('.latest')).toBeNull();
		expect(textOf(host(container), 'h2')).toHaveLength(2);
	});

	it('renders zero editing affordances, and byte-identically whether or not descriptors are passed', () => {
		const bare = mountPage(WhatWeDoPage, { props });
		const described = mountPage(WhatWeDoPage, {
			props: { ...props, edit: { copy: copyEditFor('what-we-do') } },
			config: { messageEdit }
		});

		expect(host(bare.container).querySelectorAll(AFFORDANCES)).toHaveLength(0);
		expect(host(described.container).innerHTML).toBe(host(bare.container).innerHTML);
	});
});

describe('WhatWeDoPage, editing', () => {
	it('routes copy and the h1 key, and asks projectFor once per card across the three groups', () => {
		const projectFor = rowSpy<ProjectCardData>();
		const { container } = mountPage(WhatWeDoPage, {
			props: { ...props, edit: { copy: copyEditFor('what-we-do'), projectFor } },
			adapter: fullAdapter(),
			config: { messageEdit }
		});
		const page = host(container);

		expect(labelOf(page, 'h1')).toBe('Text nav_whatWeDo');
		expect(labelOf(page, '#latest-heading')).toBe('Bloc latest_heading');
		expect(labelOf(page, '#passion-heading')).toBe('Bloc passion_heading');
		expect(projectFor.mock.calls.map(([p]) => p)).toEqual([latest, ...collaborations, ...passion]);
	});
});
