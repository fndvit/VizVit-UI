import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { sampleTimeline } from '../../../fixtures.js';
import { entityEdit, entityProperty } from '../../../edit/helpers.js';
import type { EditAdapter } from '../../../edit/types.js';
import { timelineYearId } from '../../../utils/milestones.js';
import TimelineRailProbe from './TimelineRailProbe.svelte';

const texts = (root: ParentNode, selector: string): string[] =>
	[...root.querySelectorAll(selector)].map((node) => node.textContent?.trim() ?? '');

function adapter(): EditAdapter {
	return {
		isEditing: true,
		save: vi.fn(async () => {}),
		saveProperty: vi.fn(async () => {}),
		applyOp: vi.fn(async () => {})
	};
}

describe('TimelineRail', () => {
	it('bands the entries by year, newest first, sides alternating down the whole rail', () => {
		// Handed OLDEST first, the way the home slice and the transparency list load.
		const { container } = render(TimelineRailProbe, {
			props: { milestones: [...sampleTimeline].reverse() }
		});

		expect(texts(container, 'summary h2')).toEqual(['2026', '2025', '2024']);
		expect(texts(container, 'h3')).toEqual(sampleTimeline.map((entry) => entry.title));
		expect([...container.querySelectorAll('article')].map((node) => node.classList[1])).toEqual([
			'left',
			'right',
			'left',
			'right',
			'left'
		]);
	});

	it('opens the newest year alone, or every year when asked', () => {
		const newest = render(TimelineRailProbe, { props: { milestones: sampleTimeline } });
		const opened = (root: ParentNode) =>
			[...root.querySelectorAll('details')].map((band) => band.open);
		expect(opened(newest.container)).toEqual([true, false, false]);
		expect(newest.container.querySelector('details')?.id).toBe(timelineYearId('2026'));

		const all = render(TimelineRailProbe, { props: { milestones: sampleTimeline, open: 'all' } });
		expect(opened(all.container)).toEqual([true, true, true]);
	});

	it('prints the date at the precision the row knows, and the place beside it', () => {
		const { container } = render(TimelineRailProbe, {
			props: { milestones: sampleTimeline, open: 'all' }
		});
		const metas = texts(container, '.meta').map((text) => text.replace(/\s+/g, ' '));

		expect(metas[0]).toBe('Xerrades i aparicions: 05/11/2026 · Bolonya, Itàlia');
		expect(metas[2]).toBe('Col·laboracions: abril del 2026');
		expect(metas[3]).toBe('Xerrades i aparicions: 2025 · Barcelona');
		// No kind: nothing announced ahead of the date.
		expect(metas[4]).toBe('12/02/2024');
	});

	it('colours a title by its kind and marks the rail by its area', () => {
		const { container } = render(TimelineRailProbe, { props: { milestones: sampleTimeline } });
		const entries = [...container.querySelectorAll<HTMLElement>('article')];

		expect(entries[0]?.style.getPropertyValue('--entry-color')).toBe('var(--color-orange)');
		expect(entries[1]?.style.getPropertyValue('--entry-color')).toBe('var(--color-teal)');
		expect(entries[2]?.style.getPropertyValue('--entry-color')).toBe('var(--color-navy)');
		expect(entries[4]?.style.getPropertyValue('--entry-color')).toBe('var(--color-ink)');
		expect(container.querySelectorAll('article .node svg')).toHaveLength(sampleTimeline.length);
	});

	it('offers a project entry its two destinations, and any other its one link', () => {
		const { container } = render(TimelineRailProbe, { props: { milestones: sampleTimeline } });
		const entries = [...container.querySelectorAll('article')];

		const project = [...(entries[1]?.querySelectorAll('.links a') ?? [])];
		expect(project.map((link) => link.getAttribute('href'))).toEqual([
			'https://trescincuenta.example.org',
			'/what-we-do/trescincuenta'
		]);
		expect(project[0]?.getAttribute('rel')).toBe('external noopener');
		expect(project[0]?.querySelector('strong')?.textContent).toBe('TresCincuenta');
		expect(project[1]?.textContent?.trim()).toBe('Com es va fer');

		const plain = [...(entries[0]?.querySelectorAll('.links a') ?? [])];
		expect(plain.map((link) => link.getAttribute('href'))).toEqual([
			'https://example.org/visualizing-climate'
		]);
		expect(entries[2]?.querySelector('.links')).toBeNull();
	});

	it('in the short format prints the date and the title and nothing else', () => {
		const { container } = render(TimelineRailProbe, {
			props: { milestones: sampleTimeline, format: 'short', open: 'all' }
		});

		expect(texts(container, 'h3')).toHaveLength(sampleTimeline.length);
		expect(container.querySelectorAll('time')).toHaveLength(sampleTimeline.length);
		expect(container.querySelector('.body')).toBeNull();
		expect(container.querySelector('.pictures')).toBeNull();
		expect(container.querySelector('.links')).toBeNull();
	});

	it('renders no editing affordance without an adapter, whatever descriptors it is handed', () => {
		const bare = render(TimelineRailProbe, { props: { milestones: sampleTimeline } });
		const described = render(TimelineRailProbe, {
			props: {
				milestones: sampleTimeline,
				collection: { entity: 'milestones' },
				editFor: (milestone) => ({
					title: entityEdit('milestones', milestone.id, 'ca')('title'),
					location: entityEdit('milestones', milestone.id, 'ca')('location')
				})
			}
		});

		expect(described.container.innerHTML).toBe(bare.container.innerHTML);
		expect(
			bare.container.querySelector('[contenteditable], .vit-edit-frame, button.add')
		).toBeNull();
	});

	it('editing: opens every year, anchors an add slot before each entry and one at the end, and draws an empty place', () => {
		const live = adapter();
		const { container } = render(TimelineRailProbe, {
			props: {
				milestones: sampleTimeline,
				adapter: live,
				collection: { entity: 'milestones' },
				editFor: (milestone) => ({
					location: entityEdit(
						'milestones',
						milestone.id,
						'ca'
					)('location', {
						label: `Lloc ${milestone.id}`
					}),
					kind: entityProperty('milestones', milestone.id)('kind', {
						type: 'select',
						label: 'Tipus',
						nullable: true
					})
				})
			}
		});

		expect([...container.querySelectorAll('details')].every((band) => band.open)).toBe(true);
		expect(container.querySelectorAll('button.add')).toHaveLength(sampleTimeline.length + 1);
		// Every entry shows its place while editing — three of the five have none yet.
		expect(container.querySelectorAll('.location')).toHaveLength(sampleTimeline.length);
		expect(container.querySelectorAll('.vit-edit-frame')).toHaveLength(sampleTimeline.length);
	});
});

describe('YearScrubber', () => {
	const years = [
		{ year: '2026', count: 3 },
		{ year: '2025', count: 1 },
		{ year: '2024', count: 12 }
	];

	it('links each year to its band and pictures its density, capped', () => {
		const { container } = render(TimelineRailProbe, {
			props: { milestones: sampleTimeline, years }
		});
		const nav = container.querySelector('nav');

		expect(nav?.getAttribute('aria-label')).toBe('Anys');
		expect(
			[...(nav?.querySelectorAll('a') ?? [])].map((link) => link.getAttribute('href'))
		).toEqual(['#timeline-year-2026', '#timeline-year-2025', '#timeline-year-2024']);
		expect(
			[...(nav?.querySelectorAll('li') ?? [])].map((row) => row.querySelectorAll('.dot').length)
		).toEqual([3, 1, 8]);
	});

	it('opens the band a year link lands on', () => {
		const { container } = render(TimelineRailProbe, {
			props: { milestones: sampleTimeline, years }
		});
		const band = container.querySelector<HTMLDetailsElement>('#timeline-year-2024');
		expect(band?.open).toBe(false);

		const link = container.querySelector<HTMLAnchorElement>('nav a[href="#timeline-year-2024"]');
		link?.addEventListener('click', (event) => event.preventDefault());
		link?.click();

		expect(band?.open).toBe(true);
	});
});
