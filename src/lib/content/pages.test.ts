import { describe, expect, it } from 'vitest';
import {
	GET_INVOLVED_REASON_KEYS,
	PAGE_COPY_KEYS,
	PAGE_ITEM_SECTIONS,
	PAGE_MEDIA_KEYS,
	type ItemSection,
	type MediaKey,
	type PageMedia
} from './pages.js';
import type { PageItemData, PictureData, TimelineAreaImage } from './types.js';

/**
 * The page-copy vocabulary as the two hosts depend on it. The website's
 * repository test compares it to `seed.sql` and vit-brain's census test to
 * the live table; what neither can see is the shape of the declaration
 * itself, which is what the page modules index by.
 */
describe('PAGE_COPY_KEYS', () => {
	it('declares the eight static pages the website renders from copy', () => {
		expect(Object.keys(PAGE_COPY_KEYS).sort()).toEqual(
			[
				'get-involved',
				'home',
				'legal',
				'timeline',
				'transparency',
				'weeklies',
				'what-we-do',
				'who-we-are'
			].sort()
		);
	});

	it('names every key once per page — a duplicate would be two blocks with one row', () => {
		for (const [page, keys] of Object.entries(PAGE_COPY_KEYS)) {
			expect(new Set(keys).size, page).toBe(keys.length);
			expect(keys.length, page).toBeGreaterThan(0);
		}
	});

	it('spells keys as snake_case section names, the way page_content stores them', () => {
		for (const keys of Object.values(PAGE_COPY_KEYS)) {
			for (const key of keys) expect(key).toMatch(/^[a-z]+(_[a-z]+)*$/);
		}
	});
});

describe('GET_INVOLVED_REASON_KEYS', () => {
	it('is spread into the get-involved page IN ORDER, so the list renders in declared sequence', () => {
		const keys: readonly string[] = PAGE_COPY_KEYS['get-involved'];
		const first = keys.indexOf(GET_INVOLVED_REASON_KEYS[0]);
		expect(first).toBeGreaterThan(-1);
		expect(keys.slice(first, first + GET_INVOLVED_REASON_KEYS.length)).toEqual([
			...GET_INVOLVED_REASON_KEYS
		]);
	});

	it('every reason is a key of that page and of no other', () => {
		for (const [page, keys] of Object.entries(PAGE_COPY_KEYS)) {
			const present = GET_INVOLVED_REASON_KEYS.filter((key) =>
				(keys as readonly string[]).includes(key)
			);
			expect(present.length, page).toBe(
				page === 'get-involved' ? GET_INVOLVED_REASON_KEYS.length : 0
			);
		}
	});
});

/**
 * The two other page formats. Both tables are keyed by a page and a name
 * under it, like `page_content`, so the same three facts are worth holding:
 * the pages are real ones, a name is not declared twice, and the spelling is
 * the column's.
 */
describe.each([
	['PAGE_MEDIA_KEYS', PAGE_MEDIA_KEYS],
	['PAGE_ITEM_SECTIONS', PAGE_ITEM_SECTIONS]
] as const)('%s', (_name, declared) => {
	it('declares names only for pages that have copy — a page the site renders', () => {
		const pages = Object.keys(declared);
		expect(pages.length).toBeGreaterThan(0);
		for (const page of pages) expect(Object.keys(PAGE_COPY_KEYS)).toContain(page);
	});

	it('names every key once per page, in snake_case', () => {
		for (const [page, keys] of Object.entries(declared) as [string, readonly string[]][]) {
			expect(keys.length, page).toBeGreaterThan(0);
			expect(new Set(keys).size, page).toBe(keys.length);
			for (const key of keys) expect(key).toMatch(/^[a-z]+(_[a-z]+)*$/);
		}
	});
});

describe('the page formats, as the first pages read them', () => {
	it('declares the slots and the lists the redesign starts from', () => {
		expect(PAGE_MEDIA_KEYS).toEqual({
			'who-we-are': ['collaborators'],
			'get-involved': ['gallery']
		});
		expect(PAGE_ITEM_SECTIONS).toEqual({
			transparency: ['mission', 'actions'],
			'get-involved': ['services', 'actions']
		});
	});

	it('types a page by its own names, and a slot as the pictures a collage takes', () => {
		// Compile-time assertions `npm run check` gates; the values only make
		// the case executable.
		const slot: MediaKey<'who-we-are'> = 'collaborators';
		const section: ItemSection<'get-involved'> = 'services';
		// @ts-expect-error — `gallery` is /get-involved's slot, not /who-we-are's.
		const foreign: MediaKey<'who-we-are'> = 'gallery';

		const picture: PictureData = { url: '/media/pages/office.webp', href: null, label: null };
		// One shape under two names: an area's picture IS a page's picture.
		const asArea: TimelineAreaImage = picture;
		const media: PageMedia<'get-involved'> = { gallery: [asArea] };

		const item: PageItemData = {
			id: 1,
			label: 'EMPOWER',
			marker: null,
			title: null,
			body: 'Workshops for newsrooms.',
			highlight: null,
			href: '/get-involved'
		};

		expect([slot, section, foreign]).toEqual(['collaborators', 'services', 'gallery']);
		expect(media.gallery).toEqual([picture]);
		expect(item.title).toBeNull();
	});
});
