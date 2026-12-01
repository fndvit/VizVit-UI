import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import { tick } from 'svelte';
import { entityEdit, entityProperty } from '../../../edit/helpers.js';
import type { EditAdapter } from '../../../edit/types.js';
import { areaDestination } from '../../timeline/area-link.js';
import { areaMarker } from '../../../utils/milestones.js';
import { sampleAreas } from '../../../fixtures.js';
import type { TimelineAreaEditMap } from '../../timeline/TimelineArea.svelte';
import TimelineAreasProbe from './TimelineAreasProbe.svelte';
// The stage's rows and sizes are the tokens': without the sheet a `var()` is
// invalid and the rule it sits in is dropped.
import '../../../styles/tokens.css';

const AFFORDANCES = '[contenteditable], .vit-edit-frame, button.add';

function editFor(area: { id: number }): TimelineAreaEditMap {
	const text = entityEdit('timeline_areas', area.id, 'ca');
	const property = entityProperty('timeline_areas', area.id);
	return {
		title: text('title', { label: `Títol ${area.id}` }),
		body: text('body', { format: 'multiline' }),
		category: property('category', { type: 'select', label: 'Categoria' }),
		status: property('is_published', { type: 'flag', label: 'Publicat' })
	};
}

const editingAdapter = (): EditAdapter => ({
	isEditing: true,
	save: vi.fn(async () => {}),
	saveProperty: vi.fn(async () => {})
});

describe('TimelineAreas', () => {
	it('renders one full section per area, in order, each with its own timeline link', () => {
		const { container } = render(TimelineAreasProbe, { props: { areas: sampleAreas } });

		const sections = [...container.querySelectorAll('section.area')];
		expect(sections.map((section) => section.id)).toEqual(
			sampleAreas.map((area) => `area-${area.id}`)
		);
		expect(sections.map((section) => section.querySelector('h3')?.textContent)).toEqual(
			sampleAreas.map((area) => area.title)
		);
		expect(
			sections.map((section) => section.querySelector('.more a')?.getAttribute('href'))
		).toEqual(
			sampleAreas.flatMap((area) => {
				const to = areaDestination(area, '/transparency');
				return to ? [to] : [];
			})
		);
		expect(container.querySelector('.see-all a')?.getAttribute('href')).toBe('/transparency');
	});

	it('gives the rail one anchor per area, pointing at its section, the first current until scrolled', () => {
		const { container } = render(TimelineAreasProbe, { props: { areas: sampleAreas } });

		const anchors = [...container.querySelectorAll<HTMLAnchorElement>('.rail a')];
		expect(anchors.map((a) => a.getAttribute('href'))).toEqual(
			sampleAreas.map((area) => `#area-${area.id}`)
		);
		expect(anchors.map((a) => a.getAttribute('aria-current'))).toEqual(
			sampleAreas.map((_, index) => (index === 0 ? 'true' : null))
		);
		expect(
			[...container.querySelectorAll('section.area')].map((section) =>
				section.classList.contains('upcoming')
			)
		).toEqual(sampleAreas.map((_, index) => index > 0));
		expect(container.querySelector('[role="region"]')?.getAttribute('aria-label')).toBe(
			'Les nostres àrees'
		);
	});

	it('renders the collage from the first four images, and a grey placeholder for an area without any', () => {
		const { container } = render(TimelineAreasProbe, {
			props: {
				areas: [
					{
						...sampleAreas[0]!,
						images: [...sampleAreas[0]!.images, { url: '/five.svg', href: null, label: null }]
					},
					sampleAreas[2]!
				]
			}
		});

		const [withImages, without] = [...container.querySelectorAll('section.area')];
		expect(withImages?.querySelectorAll('.collage img')).toHaveLength(4);
		// The first two pictures of the lab lead somewhere; the rest are pictures.
		expect(withImages?.querySelectorAll('.collage a.door')).toHaveLength(2);
		expect(without?.querySelector('.collage img')).toBeNull();
		expect(without?.querySelector('.collage .placeholder')).not.toBeNull();
	});

	it('stands every node beside the line, never over it, and starts the line with no tile of its own', async () => {
		const { container } = render(TimelineAreasProbe, { props: { areas: sampleAreas } });
		await tick();

		const column = container.querySelector<HTMLElement>('.rail-column')!;
		expect(column.querySelector('.start')).toBeNull();
		const line = getComputedStyle(column, '::before');
		const lineRight =
			column.getBoundingClientRect().left + parseFloat(line.left) + parseFloat(line.width);
		const nodes = [...container.querySelectorAll<HTMLElement>('.rail li .node, section.area .node')]
			.map((node) => node.getBoundingClientRect())
			.filter((box) => box.width > 0);
		expect(nodes.length).toBeGreaterThan(0);
		for (const box of nodes) expect(box.left).toBeGreaterThanOrEqual(lineRight - 0.5);
	});

	it("renders the body's **runs** as strong elements", () => {
		const { container } = render(TimelineAreasProbe, { props: { areas: sampleAreas } });

		expect(container.querySelector('section.area .body strong')?.textContent).toBe('qualsevol');
	});

	it('renders zero affordances without an adapter, descriptors or not', () => {
		const bare = render(TimelineAreasProbe, { props: { areas: sampleAreas } });
		const described = render(TimelineAreasProbe, { props: { areas: sampleAreas, editFor } });

		expect(bare.container.querySelectorAll(AFFORDANCES)).toHaveLength(0);
		expect(described.container.innerHTML).toBe(bare.container.innerHTML);
	});

	it('editing: frames every area with its panel and opens title and body inline — the runs stay until a caret lands, then the raw body, markers and all', async () => {
		const { container } = render(TimelineAreasProbe, {
			props: { areas: sampleAreas, editFor, adapter: editingAdapter() }
		});

		expect(container.querySelectorAll('section.area .vit-edit-frame')).toHaveLength(
			sampleAreas.length
		);
		const first = container.querySelector('section.area')!;
		expect(first.querySelector('h3')?.getAttribute('aria-label')).toBe('Títol 1');
		const body = first.querySelector<HTMLElement>('.body')!;
		expect(body.hasAttribute('contenteditable')).toBe(true);
		// Edit mode on, no caret: the runs render, as on the site.
		expect(body.querySelector('strong')?.textContent).toBe('qualsevol');
		// A caret in it: the source, markers and all, which is what a commit reads back.
		body.focus();
		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(body.hasAttribute('data-vit-caret')).toBe(true);
		expect(body.querySelector('strong')).toBeNull();
		expect(body.textContent).toBe(sampleAreas[0]!.body);
		body.blur();
		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(body.querySelector('strong')?.textContent).toBe('qualsevol');
	});

	it('editing: Escape after typing restores the saved text with its runs, not the raw draft', async () => {
		const { container } = render(TimelineAreasProbe, {
			props: { areas: sampleAreas, editFor, adapter: editingAdapter() }
		});
		const body = () => container.querySelector<HTMLElement>('section.area .body')!;

		body().focus();
		await new Promise((resolve) => setTimeout(resolve, 0));
		body().textContent = 'un esborrany **a mig**';
		body().dispatchEvent(new Event('input', { bubbles: true }));
		body().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
		await new Promise((resolve) => setTimeout(resolve, 0));

		expect(body().textContent).toBe(sampleAreas[0]!.body!.replaceAll('**', ''));
		expect(body().querySelector('strong')?.textContent).toBe('qualsevol');
		expect(body().hasAttribute('data-vit-caret')).toBe(false);
	});

	it('editing with a collection: an add slot after the sections, and removal on every area', () => {
		const adapter: EditAdapter = {
			...editingAdapter(),
			applyOp: async () => {}
		};
		const { container } = render(TimelineAreasProbe, {
			props: {
				areas: sampleAreas,
				editFor,
				adapter,
				collection: { entity: 'timeline_areas' as const }
			}
		});

		expect(container.querySelector('.sections .add-slot')).not.toBeNull();
		expect(container.querySelectorAll('section.area .vit-edit-frame')).toHaveLength(
			sampleAreas.length
		);
	});

	it('leaves an area without a category or an href of its own without a link, and gives it an id of its own', () => {
		const { container } = render(TimelineAreasProbe, {
			props: { areas: [{ ...sampleAreas[3]!, href: null }] }
		});

		const section = container.querySelector('section.area')!;
		expect(section.id).toBe('area-4');
		expect(section.querySelector('.more')).toBeNull();
	});
});

/**
 * THE STAGE: a wide screen, motion allowed, no editing host. One area open,
 * the others closed to their line on the rail.
 */
describe('TimelineAreas on the stage', () => {
	afterEach(async () => {
		window.scrollTo(0, 0);
		await page.viewport(414, 896);
	});

	const settle = (ms = 900): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

	async function onStage(props: Record<string, unknown> = {}) {
		await page.viewport(1300, 800);
		const view = render(TimelineAreasProbe, { props: { areas: sampleAreas, ...props } });
		await expect.poll(() => view.container.querySelector('.areas.stage')).not.toBeNull();
		await settle(50);
		return view;
	}

	const railItems = (container: Element): HTMLElement[] => [
		...container.querySelectorAll<HTMLElement>('.rail li')
	];
	const openSections = (container: Element): string[] =>
		[...container.querySelectorAll<HTMLElement>('section.area')]
			.filter((section) => getComputedStyle(section.querySelector('.layout')!).opacity === '1')
			.map((section) => section.id);

	it('exactly one area is open; the others are closed to a line each, the rest after it stacked up from the foot in order', async () => {
		const { container } = await onStage();
		await settle();

		expect(openSections(container)).toEqual([`area-${sampleAreas[0]!.id}`]);
		const items = railItems(container);
		expect(items.map((item) => item.className.match(/current|passed|upcoming/)?.[0])).toEqual(
			sampleAreas.map((_, index) => (index === 0 ? 'current' : 'upcoming'))
		);
		// In the areas' order down the rail, the open one first.
		const tops = items.map((item) => item.getBoundingClientRect().top);
		expect([...tops].sort((a, b) => a - b)).toEqual(tops);
		// The open name is the heading's size; a closed one is the small line.
		const size = (item: HTMLElement) =>
			parseFloat(getComputedStyle(item.querySelector('.label')!).fontSize);
		expect(size(items[0]!)).toBeGreaterThan(size(items[1]!) * 1.8);
		// Every node is its area's tile, on the rail's line.
		expect(
			items.map((item) => item.querySelector('.node svg')?.getAttribute('data-marker'))
		).toEqual(sampleAreas.map((area) => areaMarker(area)));
		// On the stage the rail carries the nodes: the areas wear none of their own.
		expect(container.querySelector('section.area .node')).toBeNull();
	});

	it('a closed name opens its area: the ones before it stack from the top, and the frame keeps its height', async () => {
		const { container } = await onStage();
		await settle();
		const frame = container.querySelector<HTMLElement>('.frame')!;
		const before = frame.getBoundingClientRect().height;

		const target = 1;
		container.querySelectorAll<HTMLAnchorElement>('.rail a')[target]!.click();
		await expect
			.poll(() => openSections(container), { timeout: 4000 })
			.toEqual([`area-${sampleAreas[target]!.id}`]);
		await settle();

		const items = railItems(container);
		expect(items.map((item) => item.className.match(/current|passed|upcoming/)?.[0])).toEqual(
			sampleAreas.map((_, index) =>
				index < target ? 'passed' : index === target ? 'current' : 'upcoming'
			)
		);
		const tops = items.map((item) => item.getBoundingClientRect().top);
		expect([...tops].sort((a, b) => a - b)).toEqual(tops);
		expect(container.querySelectorAll('.rail a')[target]!.getAttribute('aria-current')).toBe(
			'true'
		);
		// The stage is the screen: the same height whichever area is open.
		expect(frame.getBoundingClientRect().height).toBe(before);
		// The open name stands where its section's heading is.
		const label = items[target]!.querySelector('.label')!.getBoundingClientRect();
		const heading = container
			.querySelectorAll('section.area')
			[target]!.querySelector('h3')!
			.getBoundingClientRect();
		expect(Math.abs(label.left - heading.left)).toBeLessThan(2);
		expect(
			Math.abs(label.top + label.height / 2 - (heading.top + heading.height / 2))
		).toBeLessThan(4);
	});

	it('editing: no stage — every area open in the flow, each with its own node', async () => {
		await page.viewport(1300, 800);
		const { container } = render(TimelineAreasProbe, {
			props: { areas: sampleAreas, editFor, adapter: editingAdapter() }
		});
		await settle(100);

		expect(container.querySelector('.areas.stage')).toBeNull();
		const sections = [...container.querySelectorAll<HTMLElement>('section.area')];
		for (const section of sections) {
			expect(getComputedStyle(section.querySelector('.layout')!).opacity).toBe('1');
			expect(getComputedStyle(section.querySelector('h3')!).opacity).toBe('1');
			expect(section.querySelector('.node svg')).not.toBeNull();
		}
		// One under another, none over the next.
		const boxes = sections.map((section) => section.getBoundingClientRect());
		boxes
			.slice(1)
			.forEach((box, at) => expect(box.top).toBeGreaterThanOrEqual(boxes[at]!.bottom - 1));
		expect(getComputedStyle(container.querySelector('.rail')!).display).toBe('none');
	});
});

describe('TimelineAreas as plain content', () => {
	it('a narrow screen: every area open, one under another, each with its node on the rail — nothing pinned', async () => {
		await page.viewport(414, 896);
		const { container } = render(TimelineAreasProbe, { props: { areas: sampleAreas } });
		await new Promise((resolve) => setTimeout(resolve, 100));

		expect(container.querySelector('.areas.stage')).toBeNull();
		expect(getComputedStyle(container.querySelector('.frame')!).position).not.toBe('sticky');
		const sections = [...container.querySelectorAll<HTMLElement>('section.area')];
		expect(
			sections.map((section) => section.querySelector('.node svg')?.getAttribute('data-marker'))
		).toEqual(sampleAreas.map((area) => areaMarker(area)));
		const boxes = sections.map((section) => section.getBoundingClientRect());
		boxes
			.slice(1)
			.forEach((box, at) => expect(box.top).toBeGreaterThanOrEqual(boxes[at]!.bottom - 1));
	});
});
