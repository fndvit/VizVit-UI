import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import type { PageItemData } from '../../../content/types.js';
import type { CollectionRef, EditAdapter } from '../../../edit/types.js';
import { sampleActionItems, sampleMissionItems, sampleServiceItems } from '../../../fixtures.js';
import type { PageItemEditMap } from '../../features/FeatureItem.svelte';
import FeatureListProbe from './FeatureListProbe.svelte';
// The components read the package's tokens (a rule's hue, the marker's size).
import '../../../styles/tokens.css';

const collection: CollectionRef = { entity: 'page_items', scope: 'transparency/mission' };

const ref = (item: PageItemData, field: string) =>
	({ kind: 'entity', entity: 'page_items', id: item.id, field }) as const;

const editFor = (item: PageItemData): PageItemEditMap => ({
	label: { ref: ref(item, 'label'), locale: 'ca' },
	title: { ref: ref(item, 'title'), locale: 'ca' },
	body: { ref: ref(item, 'body'), locale: 'ca', format: 'multiline' },
	highlight: { ref: ref(item, 'highlight'), locale: 'ca' },
	marker: { ref: ref(item, 'marker'), type: 'select', label: 'Marcador', nullable: true },
	href: { ref: ref(item, 'href'), type: 'url', label: 'Enllaç', nullable: true }
});

const adapter = (overrides: Partial<EditAdapter> = {}): EditAdapter => ({
	isEditing: true,
	save: vi.fn(async () => {}),
	saveProperty: vi.fn(async () => {}),
	applyOp: vi.fn(async () => {}),
	...overrides
});

describe('FeatureList', () => {
	it('draws a marker item as its shape, its title and its paragraph, in the stored order', () => {
		const { container } = render(FeatureListProbe, { props: { items: sampleMissionItems } });

		const items = [...container.querySelectorAll('ul.feature-list > li')];
		expect(items).toHaveLength(3);
		expect(items.map((li) => li.querySelector('.title')?.textContent?.trim())).toEqual(
			sampleMissionItems.map((item) => item.title)
		);
		expect(items.map((li) => li.querySelector('svg.marker')?.getAttribute('data-marker'))).toEqual(
			sampleMissionItems.map((item) => item.marker)
		);
		// `**runs**` in a body are bold, never literal asterisks.
		expect(items[1]?.querySelector('.body strong')?.textContent).toBe('comprensibles');
		expect(items[1]?.querySelector('.body')?.textContent).not.toContain('*');
	});

	it('draws nothing for a field that is null', () => {
		const { container } = render(FeatureListProbe, { props: { items: sampleMissionItems } });

		expect(container.querySelector('.highlight')).toBeNull();
		expect(container.querySelector('.kicker')).toBeNull();

		const bare = render(FeatureListProbe, {
			props: { items: [{ ...sampleMissionItems[0]!, marker: null, title: null }] }
		});
		expect(bare.container.querySelector('svg.marker')).toBeNull();
		expect(bare.container.querySelector('h3')).toBeNull();
	});

	it('makes the title the link when the item leads somewhere: a path inside, an https URL out', () => {
		const items: PageItemData[] = [
			sampleMissionItems[2]!,
			{ ...sampleMissionItems[0]!, href: 'https://example.org/x' },
			{ ...sampleMissionItems[1]!, href: 'javascript:alert(1)' }
		];
		const { container } = render(FeatureListProbe, { props: { items } });
		const titles = [...container.querySelectorAll('.title')];

		expect(titles[0]?.querySelector('a')?.getAttribute('href')).toBe('/transparency');
		const out = titles[1]?.querySelector('a');
		expect(out?.getAttribute('href')).toBe('https://example.org/x');
		expect(out?.getAttribute('rel')).toBe('external noopener');
		// Anything that is neither is text, never an href.
		expect(titles[2]?.querySelector('a')).toBeNull();
		expect(titles[2]?.textContent?.trim()).toBe(items[2]!.title);
	});

	it('draws a rail item as its label down the edge of a ruled block, with the highlighted line', () => {
		const { container } = render(FeatureListProbe, {
			props: { items: sampleServiceItems, variant: 'rail' }
		});

		const blocks = [...container.querySelectorAll('.labelled-block')];
		expect(blocks).toHaveLength(2);
		expect(blocks[0]?.querySelector('.vertical-label')?.textContent?.trim()).toBe('Empower');
		expect(blocks[0]?.querySelector('.body p.body')?.textContent).toBe(sampleServiceItems[0]!.body);
		expect(blocks[0]?.querySelector('.highlight')?.textContent).toBe(
			sampleServiceItems[0]!.highlight
		);
		expect(container.querySelector('svg.marker')).toBeNull();
	});

	it('draws a links item as one arrow link', () => {
		const { container } = render(FeatureListProbe, {
			props: { items: sampleActionItems, variant: 'links' }
		});

		const links = [...container.querySelectorAll('.arrow-link a')];
		expect(links.map((a) => a.getAttribute('href'))).toEqual([
			'/legal',
			'https://example.org/patreon'
		]);
		expect(links[0]?.querySelector('strong')?.textContent).toBe('estatuts');
		expect(container.querySelector('h3')).toBeNull();
	});

	it('lays the items off the grid with a scatter preset, still as one list', () => {
		const { container } = render(FeatureListProbe, {
			props: { items: sampleMissionItems, scatter: 'trio' }
		});

		expect(container.querySelector('ul.feature-list')).toBeNull();
		const items = [...container.querySelectorAll<HTMLElement>('ul.scatter > li')];
		expect(items).toHaveLength(3);
		expect(items.every((li) => li.querySelector('.feature.marker') !== null)).toBe(true);
	});

	it('renders nothing for an empty list', () => {
		const { container } = render(FeatureListProbe, { props: { items: [] } });
		expect(container.querySelector('ul')).toBeNull();
	});
});

describe('FeatureList, edited', () => {
	it('is the same markup with edit maps and no adapter as with neither', () => {
		const plain = render(FeatureListProbe, { props: { items: sampleMissionItems } });
		const mapped = render(FeatureListProbe, {
			props: { items: sampleMissionItems, editFor, collection }
		});
		expect(mapped.container.innerHTML).toBe(plain.container.innerHTML);
	});

	it('offers the add slot and a remove per item only with a collection and applyOp', () => {
		const without = render(FeatureListProbe, {
			props: { items: sampleMissionItems, editFor, adapter: adapter() }
		});
		expect(without.container.querySelector('button.add')).toBeNull();

		const noOp = render(FeatureListProbe, {
			props: {
				items: sampleMissionItems,
				editFor,
				collection,
				adapter: adapter({ applyOp: undefined })
			}
		});
		expect(noOp.container.querySelector('button.add')).toBeNull();

		const applyOp = vi.fn(async () => {});
		const live = render(FeatureListProbe, {
			props: { items: sampleMissionItems, editFor, collection, adapter: adapter({ applyOp }) }
		});
		const add = live.container.querySelector<HTMLButtonElement>('button.add');
		expect(add).not.toBeNull();
		add!.click();
		expect(applyOp).toHaveBeenCalledWith({ kind: 'create', collection });
	});

	it('offers the add slot on an empty list, so the first item can be made', () => {
		const { container } = render(FeatureListProbe, {
			props: { items: [], editFor, collection, adapter: adapter() }
		});
		expect(container.querySelector('button.add')).not.toBeNull();
	});

	it('draws an empty text that can be edited, and a linked title as text, while editing', () => {
		const { container } = render(FeatureListProbe, {
			props: { items: [sampleMissionItems[2]!], editFor, adapter: adapter() }
		});

		// highlight and label are null on the row: read-only they draw nothing.
		expect(container.querySelector('.highlight')).not.toBeNull();
		expect(container.querySelector('.kicker')).not.toBeNull();
		// The title leads to /transparency when read; edited, a click must place the caret.
		expect(container.querySelector('.title a')).toBeNull();
		expect(container.querySelector('.title')?.textContent?.trim()).toBe(
			sampleMissionItems[2]!.title
		);
	});

	it('edits a rail label as a line of the block, and unlinks the turned one', () => {
		const item: PageItemData = { ...sampleServiceItems[0]!, href: '/get-involved' };
		const read = render(FeatureListProbe, { props: { items: [item], variant: 'rail' } });
		expect(read.container.querySelector('.label a')?.getAttribute('href')).toBe('/get-involved');
		expect(read.container.querySelector('.label-edit')).toBeNull();

		const edited = render(FeatureListProbe, {
			props: { items: [item], variant: 'rail', editFor, adapter: adapter() }
		});
		expect(edited.container.querySelector('.label a')).toBeNull();
		expect(edited.container.querySelector('.label-edit')?.textContent?.trim()).toBe('Empower');
	});
});
