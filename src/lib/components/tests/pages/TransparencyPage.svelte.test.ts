import { describe, expect, it } from 'vitest';
import type { DocumentData, PageItemData, TimelineAreaData } from '../../../content/types.js';
import {
	sampleActionItems,
	sampleAreas,
	sampleDocuments,
	sampleMissionItems,
	samplePageCopy
} from '../../../fixtures.js';
import TransparencyPage from '../../pages/TransparencyPage.svelte';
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

const content = samplePageCopy('transparency');
const items = {
	mission: sampleMissionItems,
	statutes: [sampleActionItems[0]],
	reports: [sampleActionItems[1]]
};
const props = { content, items, areas: sampleAreas, documents: sampleDocuments };

const collections = {
	mission: { entity: 'page_items', scope: 'transparency/mission' },
	statutes: { entity: 'page_items', scope: 'transparency/statutes' },
	reports: { entity: 'page_items', scope: 'transparency/reports' },
	areas: { entity: 'timeline_areas' },
	documents: { entity: 'documents' }
} as const;

describe('TransparencyPage, read-only', () => {
	it('titles the document from the nav key and heads the page with the mission', async () => {
		const { container } = mountPage(TransparencyPage, { props });
		const page = host(container);

		await expect.poll(() => document.title).toBe('Transparència — ViT');
		expect(textOf(page, 'h1')).toEqual([content.mission_heading]);
		expect(textOf(page, 'h2')).toEqual([
			content.areas_intro,
			content.statutes_heading,
			content.reports_heading
		]);
	});

	it('draws the four bands from their own props — and no timeline, search or chips', () => {
		const { container } = mountPage(TransparencyPage, { props });
		const page = host(container);

		expect(page.querySelectorAll('.mission [data-item]')).toHaveLength(sampleMissionItems.length);
		expect(page.querySelectorAll('.areas [data-area]')).toHaveLength(sampleAreas.length);
		expect(page.querySelectorAll('.reports [data-category]')).toHaveLength(3);
		expect(page.querySelectorAll('.reports [data-category] li')).toHaveLength(
			sampleDocuments.length
		);
		expect(
			[...page.querySelectorAll('.statutes .actions a')].map((a) => a.getAttribute('href'))
		).toEqual([sampleActionItems[0].href]);
		expect(
			[...page.querySelectorAll('.reports .actions a')].map((a) => a.getAttribute('href'))
		).toEqual([sampleActionItems[1].href]);

		expect(page.querySelector('.timeline')).toBeNull();
		expect(page.querySelector('input')).toBeNull();
		expect(page.querySelector('[data-preset="transparency"]')).not.toBeNull();
	});

	it('gives each area the tile of its category and a link to its history on /timeline', () => {
		const areas: TimelineAreaData[] = [
			{ ...sampleAreas[0], id: 1, category: 'lab', href: null },
			{ ...sampleAreas[0], id: 2, category: null, href: null },
			{ ...sampleAreas[0], id: 3, category: 'tools', href: '/what-we-do' }
		];
		const { container } = mountPage(TransparencyPage, { props: { ...props, areas } });
		const rows = [...host(container).querySelectorAll('.areas [data-area]')];

		expect(
			rows.map((row) => row.querySelector('[data-marker]')?.getAttribute('data-marker'))
		).toEqual(['square-magenta', 'hatch-navy', 'quarter-navy']);
		expect(rows.map((row) => row.querySelector('.more a')?.getAttribute('href') ?? null)).toEqual([
			'/timeline?category=lab',
			null,
			'/what-we-do'
		]);
	});

	it('links a document to its file, and prints one without a file as its title', () => {
		const { container } = mountPage(TransparencyPage, { props });
		const page = host(container);

		const agreements = [...page.querySelectorAll('[data-category="agreement"] li')];
		expect(agreements[0].querySelector('a')?.getAttribute('href')).toBe(sampleDocuments[0].url);
		expect(agreements[0].querySelector('a')?.getAttribute('rel')).toBe('external noopener');
		expect(agreements[1].querySelector('a')).toBeNull();
		expect(agreements[1].textContent?.trim()).toBe(sampleDocuments[1].title);
	});

	it('sets the grants under a label across their head, the other two beside a label up their edge', () => {
		const { container } = mountPage(TransparencyPage, { props });
		const page = host(container);

		expect(page.querySelector('[data-category="grant"] .topped .top-label')).not.toBeNull();
		expect(page.querySelector('[data-category="grant"] .labelled-block')).toBeNull();
		for (const category of ['agreement', 'contract']) {
			expect(page.querySelector(`[data-category="${category}"] .labelled-block`)).not.toBeNull();
			expect(page.querySelector(`[data-category="${category}"] .topped`)).toBeNull();
		}
		// Named once: the list carries the label, the drawn one is for the eye.
		expect(
			page.querySelector('[data-category="grant"] ul')?.getAttribute('aria-label')
		).toBeTruthy();
	});

	it('drops a category with no document, and a band’s links with no item', () => {
		const { container } = mountPage(TransparencyPage, {
			props: {
				...props,
				documents: sampleDocuments.filter((document) => document.category !== 'grant'),
				items: { ...items, statutes: [] }
			}
		});
		const page = host(container);

		expect(
			[...page.querySelectorAll('[data-category]')].map((el) => el.getAttribute('data-category'))
		).toEqual(['agreement', 'contract']);
		expect(page.querySelector('.statutes .actions a')).toBeNull();
	});

	it('renders zero editing affordances, and byte-identically whether or not descriptors are passed', () => {
		const bare = mountPage(TransparencyPage, { props });
		const described = mountPage(TransparencyPage, {
			props: { ...props, edit: { copy: copyEditFor('transparency'), ...collections } },
			config: { messageEdit }
		});

		expect(host(bare.container).querySelectorAll(AFFORDANCES)).toHaveLength(0);
		expect(host(described.container).innerHTML).toBe(host(bare.container).innerHTML);
	});
});

describe('TransparencyPage, editing', () => {
	it('opens the copy, asks each producer per row, and offers an add slot per list and per document category', () => {
		const itemFor = rowSpy<PageItemData>();
		const areaFor = rowSpy<TimelineAreaData>();
		const documentFor = rowSpy<DocumentData>();
		const { container } = mountPage(TransparencyPage, {
			props: {
				...props,
				edit: { copy: copyEditFor('transparency'), itemFor, areaFor, documentFor, ...collections }
			},
			adapter: fullAdapter(),
			config: { messageEdit }
		});
		const page = host(container);

		expect(labelOf(page, 'h1')).toBe('Bloc mission_heading');
		expect(labelOf(page, '#areas-intro')).toBe('Bloc areas_intro');
		expect(labelOf(page, '#statutes-heading')).toBe('Bloc statutes_heading');
		expect(labelOf(page, '#reports-heading')).toBe('Bloc reports_heading');

		expect(itemFor.mock.calls.map(([item]) => item)).toEqual([
			...items.mission,
			...items.statutes,
			...items.reports
		]);
		expect(areaFor.mock.calls.map(([area]) => area)).toEqual(sampleAreas);
		// Column by column, in the categories' declared order.
		expect(documentFor.mock.calls.map(([document]) => document.id)).toEqual([31, 32, 33, 34]);

		// mission + areas + statutes + reports links + three document columns.
		expect(page.querySelectorAll('button.add')).toHaveLength(7);
	});

	it('keeps an empty category for an editor: its add slot makes the first document', () => {
		const { container } = mountPage(TransparencyPage, {
			props: { ...props, documents: [], edit: { documents: collections.documents } },
			adapter: fullAdapter()
		});
		const page = host(container);

		expect(page.querySelectorAll('[data-category]')).toHaveLength(3);
		expect(page.querySelectorAll('.reports [data-category] button.add')).toHaveLength(3);
	});

	it('prints a document as plain text while its title is editable — a click places the caret', () => {
		const { container } = mountPage(TransparencyPage, {
			props: {
				...props,
				edit: {
					documentFor: (document: DocumentData) => ({
						title: {
							ref: { kind: 'entity', entity: 'documents', id: document.id, field: 'title' },
							locale: 'ca'
						}
					})
				}
			},
			adapter: fullAdapter()
		});

		expect(host(container).querySelector('[data-category] li a')).toBeNull();
	});
});
