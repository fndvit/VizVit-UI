import { describe, expect, it } from 'vitest';
import type { PageItemData } from '../../../content/types.js';
import {
	sampleActionItems,
	sampleAreas,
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
const items = { services: sampleServiceItems, actions: sampleActionItems };
const media = { gallery: sampleAreas[0].images.slice(0, 2) };
const props = { content, items, media };

describe('GetInvolvedPage, read-only', () => {
	it('titles the document from the nav key and heads the page with the services', async () => {
		const { container } = mountPage(GetInvolvedPage, { props });
		const page = host(container);

		await expect.poll(() => document.title).toBe("Implica-t'hi — ViT");
		expect(textOf(page, 'h1')).toEqual([content.services_heading]);
		expect(textOf(page, 'h2')).toEqual([content.support_heading]);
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

	it('sets two photos as the pair the design draws, and any other number as a collage', () => {
		const pair = host(mountPage(GetInvolvedPage, { props }).container);
		expect(pair.querySelectorAll('.gallery.pair .photo img')).toHaveLength(2);

		const three = host(
			mountPage(GetInvolvedPage, {
				props: { ...props, media: { gallery: sampleAreas[0].images.slice(0, 3) } }
			}).container
		);
		expect(three.querySelector('.gallery.pair')).toBeNull();
		expect(three.querySelectorAll('.gallery img')).toHaveLength(3);
	});

	it('has no careers band, and drops the gallery without a picture', () => {
		const { container } = mountPage(GetInvolvedPage, {
			props: { ...props, media: { gallery: [] } }
		});
		const page = host(container);

		expect(page.querySelector('.careers')).toBeNull();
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
					actions: { entity: 'page_items', scope: 'get-involved/actions' }
				}
			},
			config: { messageEdit }
		});

		expect(host(bare.container).querySelectorAll(AFFORDANCES)).toHaveLength(0);
		expect(host(described.container).innerHTML).toBe(host(bare.container).innerHTML);
	});
});

describe('GetInvolvedPage, editing', () => {
	it('opens the copy, asks itemFor per row of both lists, and offers two add slots', () => {
		const itemFor = rowSpy<PageItemData>();
		const { container } = mountPage(GetInvolvedPage, {
			props: {
				...props,
				edit: {
					copy: copyEditFor('get-involved'),
					itemFor,
					services: { entity: 'page_items', scope: 'get-involved/services' },
					actions: { entity: 'page_items', scope: 'get-involved/actions' }
				}
			},
			adapter: fullAdapter(),
			config: { messageEdit }
		});
		const page = host(container);

		expect(labelOf(page, 'h1')).toBe('Bloc services_heading');
		expect(labelOf(page, '#support-heading')).toBe('Bloc support_heading');
		expect(itemFor.mock.calls.map(([item]) => item)).toEqual([
			...sampleServiceItems,
			...sampleActionItems
		]);
		expect(page.querySelectorAll('button.add')).toHaveLength(2);
	});
});
