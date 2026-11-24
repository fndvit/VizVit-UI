import { describe, expect, it } from 'vitest';
import type { JobOpeningData, PageItemData } from '../../../content/types.js';
import {
	sampleActionItems,
	sampleAreas,
	sampleJobs,
	samplePageCopy,
	sampleServiceItems
} from '../../../fixtures.js';
import GetInvolvedPage from '../../pages/GetInvolvedPage.svelte';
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

const content = samplePageCopy('get-involved');
const jobs = sampleJobs.map((job, index) => ({ ...job, id: index + 1 }));
const items = { services: sampleServiceItems, actions: sampleActionItems };
const media = { gallery: sampleAreas[0].images.slice(0, 2) };
const props = { content, items, media, jobs };

describe('GetInvolvedPage, read-only', () => {
	it('titles the document from the nav key and heads the page with the services', async () => {
		const { container } = mountPage(GetInvolvedPage, { props });
		const page = host(container);

		await expect.poll(() => document.title).toBe("Implica-t'hi — ViT");
		expect(textOf(page, 'h1')).toEqual([content.services_heading]);
		expect(textOf(page, 'h2')).toEqual([content.support_heading, content.careers_heading]);
	});

	it('lists the services, the gallery and the actions from their own props — and no contact form', () => {
		const { container } = mountPage(GetInvolvedPage, { props });
		const page = host(container);

		expect(page.querySelectorAll('.services li')).toHaveLength(sampleServiceItems.length);
		expect(page.querySelectorAll('.gallery img')).toHaveLength(media.gallery.length);
		expect([...page.querySelectorAll('.support a')].map((a) => a.getAttribute('href'))).toEqual(
			sampleActionItems.map((item) => item.href)
		);
		expect(page.querySelector('form')).toBeNull();
		expect(page.querySelector('[data-preset="get-involved"]')).not.toBeNull();
	});

	it('drops the careers band without an opening, and the gallery without a picture', () => {
		const { container } = mountPage(GetInvolvedPage, {
			props: { ...props, jobs: [], media: { gallery: [] } }
		});
		const page = host(container);

		expect(page.querySelector('#careers-heading')).toBeNull();
		expect(page.querySelector('.gallery')).toBeNull();
		expect(textOf(page, 'h2')).toEqual([content.support_heading]);
	});

	it('renders zero editing affordances, and byte-identically whether or not descriptors are passed', () => {
		const bare = mountPage(GetInvolvedPage, { props });
		const described = mountPage(GetInvolvedPage, {
			props: {
				...props,
				edit: {
					copy: copyEditFor('get-involved'),
					services: { entity: 'page_items', scope: 'get-involved/services' },
					actions: { entity: 'page_items', scope: 'get-involved/actions' },
					jobs: { entity: 'job_openings' }
				}
			},
			config: { messageEdit }
		});

		expect(host(bare.container).querySelectorAll(AFFORDANCES)).toHaveLength(0);
		expect(host(described.container).innerHTML).toBe(host(bare.container).innerHTML);
	});

	it('a described page with no opening still shows no careers band to a reader', () => {
		const { container } = mountPage(GetInvolvedPage, {
			props: { ...props, jobs: [], edit: { jobs: { entity: 'job_openings' } } }
		});
		expect(host(container).querySelector('#careers-heading')).toBeNull();
	});
});

describe('GetInvolvedPage, editing', () => {
	it('opens the copy, asks itemFor per row of both lists and jobFor per opening, and offers three add slots', () => {
		const itemFor = rowSpy<PageItemData>();
		const jobFor = rowSpy<JobOpeningData>();
		const { container } = mountPage(GetInvolvedPage, {
			props: {
				...props,
				edit: {
					copy: copyEditFor('get-involved'),
					itemFor,
					services: { entity: 'page_items', scope: 'get-involved/services' },
					actions: { entity: 'page_items', scope: 'get-involved/actions' },
					jobFor,
					jobs: { entity: 'job_openings' }
				}
			},
			adapter: fullAdapter(),
			config: { messageEdit }
		});
		const page = host(container);

		expect(labelOf(page, 'h1')).toBe('Bloc services_heading');
		expect(labelOf(page, '#support-heading')).toBe('Bloc support_heading');
		expect(labelOf(page, '#careers-heading')).toBe('Bloc careers_heading');
		expect(itemFor.mock.calls.map(([item]) => item)).toEqual([
			...sampleServiceItems,
			...sampleActionItems
		]);
		expect(jobFor.mock.calls.map(([j]) => j)).toEqual(jobs);
		expect(page.querySelectorAll('button.add')).toHaveLength(3);
	});

	it('keeps the careers band for an editor with no opening yet: its add slot makes the first one', () => {
		const { container } = mountPage(GetInvolvedPage, {
			props: { ...props, jobs: [], edit: { jobs: { entity: 'job_openings' } } },
			adapter: fullAdapter()
		});
		const page = host(container);

		expect(page.querySelector('#careers-heading')).not.toBeNull();
		expect(page.querySelectorAll('.careers button.add')).toHaveLength(1);
	});
});
