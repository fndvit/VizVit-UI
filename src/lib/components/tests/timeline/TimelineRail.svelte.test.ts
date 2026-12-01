import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { sampleTimeline } from '../../../fixtures.js';
import { entityEdit, entityProperty } from '../../../edit/helpers.js';
import type { EditAdapter } from '../../../edit/types.js';
import { timelineDotGroups, timelineEntryId, timelineYearId } from '../../../utils/milestones.js';
import TimelineRailProbe from './TimelineRailProbe.svelte';
// The geometry under test is spelled in tokens: a gutter, a gap, a node.
import '../../../styles/tokens.css';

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

		expect(texts(container, '.year h2')).toEqual(['2026', '2025', '2024']);
		expect(texts(container, 'h3')).toEqual(sampleTimeline.map((entry) => entry.title));
		expect([...container.querySelectorAll('article')].map((node) => node.classList[1])).toEqual([
			'left',
			'right',
			'left',
			'right',
			'left'
		]);
	});

	const folded = (root: ParentNode): boolean[] =>
		[...root.querySelectorAll('.year')].map((band) => band.hasAttribute('data-folded'));

	it('never folds a year when every year is asked for', async () => {
		const { container } = render(TimelineRailProbe, {
			props: { milestones: sampleTimeline, open: 'all', lead: '200vh' }
		});

		expect(container.querySelector('.year')?.id).toBe(timelineYearId('2026'));
		// Long enough for the script to have folded them, had it meant to.
		await new Promise((resolve) => setTimeout(resolve, 150));
		expect(folded(container)).toEqual([false, false, false]);
	});

	it('folds the years below the newest once the script runs, and unfolds one as the reader scrolls to it', async () => {
		const { container } = render(TimelineRailProbe, {
			props: { milestones: sampleTimeline, lead: '200vh' }
		});

		// Below the screen's foot: 2025 and 2024 are their lines; the newest never folds.
		await expect.poll(() => folded(container)).toEqual([false, true, true]);
		const band = container.querySelector<HTMLElement>(`#${timelineYearId('2025')}`);
		expect(band?.querySelector('.fold')?.getBoundingClientRect().height).toBe(0);

		band?.scrollIntoView({ block: 'start' });
		// The observer answers on a rendered frame: slow on a loaded CI runner.
		await expect.poll(() => folded(container)[1], { timeout: 10_000 }).toBe(false);
		// One at a time: 2024's line is on screen too, and waits its turn.
		expect(folded(container)[2]).toBe(true);
		await expect
			.poll(() => band?.querySelector('.fold')?.getBoundingClientRect().height ?? 0, {
				timeout: 10_000
			})
			.toBeGreaterThan(20);
		window.scrollTo(0, 0);
	});

	it('opens a folded year — and every year above it — when asked to reveal something inside', async () => {
		const { container } = render(TimelineRailProbe, {
			props: { milestones: sampleTimeline, lead: '200vh' }
		});
		await expect.poll(() => folded(container)).toEqual([false, true, true]);

		container
			.querySelector(`#${timelineEntryId(15)}`)
			?.dispatchEvent(new CustomEvent('timelinereveal', { bubbles: true }));

		await expect.poll(() => folded(container)).toEqual([false, false, false]);
	});

	it('opens the year keyboard focus moves into', async () => {
		const { container } = render(TimelineRailProbe, {
			props: { milestones: sampleTimeline, lead: '200vh' }
		});
		await expect.poll(() => folded(container)).toEqual([false, true, true]);

		container.querySelector<HTMLElement>(`#${timelineEntryId(15)}`)?.focus({ preventScroll: true });

		await expect.poll(() => folded(container)).toEqual([false, false, false]);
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

	it('in the short format prints the date, the title and the text — always shown — and no picture or link', () => {
		const { container } = render(TimelineRailProbe, {
			props: { milestones: sampleTimeline, format: 'short', open: 'all' }
		});

		expect(texts(container, 'h3')).toHaveLength(sampleTimeline.length);
		expect(container.querySelectorAll('time')).toHaveLength(sampleTimeline.length);
		const withText = sampleTimeline.filter((milestone) => milestone.body);
		expect(withText.length).toBeGreaterThan(0);
		expect(texts(container, '.body')).toEqual(withText.map((milestone) => milestone.body));
		for (const body of container.querySelectorAll<HTMLElement>('.body')) {
			expect(getComputedStyle(body).visibility).toBe('visible');
			expect(body.getBoundingClientRect().height).toBeGreaterThan(0);
		}
		expect(container.querySelector('.stage')).toBeNull();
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

	it('editing: opens every year, anchors an add slot before each entry and one at the end, and draws an empty place', async () => {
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

		await new Promise((resolve) => setTimeout(resolve, 150));
		expect(container.querySelector('[data-folded]')).toBeNull();
		expect(container.querySelectorAll('button.add')).toHaveLength(sampleTimeline.length + 1);
		// Every entry shows its place while editing — three of the five have none yet.
		expect(container.querySelectorAll('.location')).toHaveLength(sampleTimeline.length);
		expect(container.querySelectorAll('.vit-edit-frame')).toHaveLength(sampleTimeline.length);
	});
});

describe('TimelineEntry, short', () => {
	const mount = async (format: 'short' | 'expanded' = 'short') => {
		await page.viewport(1280, 900);
		return render(TimelineRailProbe, {
			props: { milestones: sampleTimeline, format, open: 'all' }
		});
	};

	it('prints each entry on one line, every one from the same left edge, the rail to their left', async () => {
		const { container } = await mount();
		const entries = [...container.querySelectorAll<HTMLElement>('article.entry')];
		const rail = container.querySelector('.rail')?.getBoundingClientRect();
		if (!rail) throw new Error('no rail');

		expect(new Set(entries.map((one) => Math.round(one.getBoundingClientRect().left))).size).toBe(
			1
		);
		for (const one of entries) {
			const parts = [...one.querySelectorAll<HTMLElement>('.meta, h3, .body')].map((part) =>
				part.getBoundingClientRect()
			);
			// One line: every part overlaps every other vertically, and they run left to right.
			const top = Math.max(...parts.map((box) => box.top));
			const bottom = Math.min(...parts.map((box) => box.bottom));
			expect(bottom).toBeGreaterThan(top);
			for (const [index, box] of parts.entries()) {
				if (index > 0) expect(box.left).toBeGreaterThanOrEqual(parts[index - 1]!.right - 0.5);
				expect(box.right).toBeLessThanOrEqual(rail.right + 0.5);
			}
			const node = one.querySelector('.node')?.getBoundingClientRect();
			expect(node && node.right).toBeLessThan(one.getBoundingClientRect().left);
		}
	});

	it('cuts a text too long for its line on screen only: whole in the document and under the pointer', async () => {
		const { container } = await mount();
		const body = container.querySelector<HTMLElement>('.body.brief');
		if (!body) throw new Error('no text');
		const style = getComputedStyle(body);
		expect(style.whiteSpace).toBe('nowrap');
		expect(style.textOverflow).toBe('ellipsis');
		expect(body.getAttribute('title')).toBe(body.textContent);
	});

	it('changing the format moves the entries to their new places instead of cutting to them', async () => {
		const { container, rerender } = await mount('expanded');
		const title = container.querySelector(`#${timelineEntryId(12)} h3`);

		await rerender({ format: 'short' });

		// The same title, not a new one — and its entry is travelling.
		expect(container.querySelector(`#${timelineEntryId(12)} h3`)).toBe(title);
		const travelling = [...container.querySelectorAll('li')].filter((item) =>
			item.getAnimations().some((animation) => !(animation instanceof CSSAnimation))
		);
		expect(travelling.length).toBeGreaterThan(0);
		expect(container.querySelector('.rail')?.classList.contains('switching')).toBe(true);
		await expect
			.poll(() => container.querySelector('.rail')?.classList.contains('switching'), {
				timeout: 3000
			})
			.toBe(false);
	});
});

describe('TimelineEntry, expanded', () => {
	const mount = async () => {
		await page.viewport(1280, 900);
		return render(TimelineRailProbe, { props: { milestones: sampleTimeline, open: 'all' } });
	};
	const entry = (root: ParentNode, id: number): HTMLElement => {
		const found = root.querySelector<HTMLElement>(`#${timelineEntryId(id)}`);
		if (!found) throw new Error(`no entry ${id}`);
		return found;
	};
	const opacity = (node: Element | null): string => (node ? getComputedStyle(node).opacity : '');

	it('holds its text back until asked, and showing it moves nothing: the collage gives up the room', async () => {
		const { container } = await mount();
		const first = entry(container, 11);
		const next = entry(container, 12);
		const reveal = first.querySelector('.reveal');
		const pictures = first.querySelector<HTMLElement>('.pictures');
		if (!pictures) throw new Error('no pictures');

		// In the document, for a screen reader, and not shown.
		expect(first.querySelector('.body')?.textContent).toContain('Air Quality Life Index');
		expect(opacity(reveal)).toBe('0');
		expect(reveal?.getBoundingClientRect().height).toBe(0);
		expect(first.getAttribute('tabindex')).toBe('0');

		const before = {
			height: first.getBoundingClientRect().height,
			nextTop: next.getBoundingClientRect().top,
			collage: pictures.getBoundingClientRect().height
		};

		// A tap: the touch screen's way in.
		first.click();
		await expect.poll(() => opacity(reveal)).toBe('1');
		await expect
			.poll(() => pictures.getBoundingClientRect().height)
			.toBeLessThan(before.collage - 10);
		expect(reveal?.getBoundingClientRect().height).toBeGreaterThan(10);

		expect(first.getBoundingClientRect().height).toBe(before.height);
		expect(next.getBoundingClientRect().top).toBe(before.nextTop);

		// And a second tap puts it away.
		first.click();
		await expect.poll(() => opacity(reveal)).toBe('0');
		expect(first.getBoundingClientRect().height).toBe(before.height);
	});

	it("with no picture to borrow from, keeps its text's own room and only fades it in", async () => {
		const { container } = await mount();
		const plain = entry(container, 15);
		const reveal = plain.querySelector('.reveal');
		const height = plain.getBoundingClientRect().height;

		expect(opacity(reveal)).toBe('0');
		expect(reveal?.getBoundingClientRect().height).toBeGreaterThan(10);

		plain.click();
		await expect.poll(() => opacity(reveal)).toBe('1');
		expect(plain.getBoundingClientRect().height).toBe(height);
	});

	it('an entry with nothing to show is no tab stop', async () => {
		const { container } = await mount();
		const bare = entry(container, 13);
		expect(bare.querySelector('.reveal')).toBeNull();
		expect(bare.hasAttribute('tabindex')).toBe(false);
	});

	it('draws its pictures as square-cornered prints of different sizes that fill their boxes', async () => {
		const { container } = await mount();
		const prints = [...entry(container, 11).querySelectorAll<HTMLElement>('.collage .print')];

		expect(prints).toHaveLength(2);
		const sizes = prints.map((print) => {
			const box = print.getBoundingClientRect();
			return `${Math.round(box.width)}x${Math.round(box.height)}`;
		});
		expect(new Set(sizes).size).toBe(2);
		for (const print of prints) {
			expect(getComputedStyle(print).borderRadius).toBe('0px');
			const img = print.querySelector('img');
			expect(img && getComputedStyle(img).objectFit).toBe('cover');
		}
	});

	it("hangs the node beside the rail, above its connector, the connector ending at the node's edge on its middle", async () => {
		const { container } = await mount();
		for (const id of [11, 12]) {
			const one = entry(container, id);
			const node = one.querySelector<HTMLElement>('.node');
			const connector = one.querySelector<HTMLElement>('.connector');
			if (!node || !connector) throw new Error('no node');
			const nodeBox = node.getBoundingClientRect();
			const line = connector.getBoundingClientRect();

			expect(Number(getComputedStyle(node).zIndex)).toBeGreaterThan(
				Number(getComputedStyle(connector).zIndex)
			);
			// Vertically on the node's middle…
			expect(
				Math.abs(line.top + line.height / 2 - (nodeBox.top + nodeBox.height / 2))
			).toBeLessThan(1.5);
			// …and stopping at its near edge: left entries reach it from the left, right ones from the right.
			const gap = one.classList.contains('left')
				? Math.abs(line.right - nodeBox.left)
				: Math.abs(line.left - nodeBox.right);
			expect(gap).toBeLessThan(1.5);
			// And the other end is right at the title: a hairline away, on either side.
			const title = one.querySelector('h3')?.getBoundingClientRect();
			if (!title) throw new Error('no title');
			const reach = one.classList.contains('left')
				? line.left - title.right
				: title.left - line.right;
			expect(reach).toBeGreaterThan(0);
			expect(reach).toBeLessThan(10);
			// The node hangs BESIDE the rail, never on it: one edge against the
			// line, the whole tile on the entry's own side.
			const rail = container.querySelector('.rail')?.getBoundingClientRect();
			if (!rail) throw new Error('no rail');
			const railLine = rail.left + rail.width / 2;
			const edge = one.classList.contains('left') ? nodeBox.right : nodeBox.left;
			expect(Math.abs(edge - railLine)).toBeLessThan(1.5);
		}
	});

	it('editing shows every text at once', async () => {
		await page.viewport(1280, 900);
		const { container } = render(TimelineRailProbe, {
			props: {
				milestones: sampleTimeline,
				adapter: adapter(),
				editFor: (milestone) => ({ body: entityEdit('milestones', milestone.id, 'ca')('body') })
			}
		});
		const first = entry(container, 11);
		await expect.poll(() => opacity(first.querySelector('.reveal'))).toBe('1');
		expect(first.hasAttribute('tabindex')).toBe(false);
	});
});

describe('YearScrubber', () => {
	const years = timelineDotGroups(sampleTimeline).map(({ year, groups }) => ({
		year,
		groups: groups.map((group) =>
			group.map((row) => ({ id: row.id, label: `${row.title}, ${row.occurredOn}` }))
		)
	}));

	it('links each year to its band and dots every entry, a space between runs of consecutive months', () => {
		const { container } = render(TimelineRailProbe, {
			props: { milestones: sampleTimeline, years }
		});
		const nav = container.querySelector('nav');

		expect(nav?.getAttribute('aria-label')).toBe('Anys');
		expect(
			[...(nav?.querySelectorAll('a.year-link') ?? [])].map((link) => link.getAttribute('href'))
		).toEqual(['#timeline-year-2026', '#timeline-year-2025', '#timeline-year-2024']);

		const rows = [...(nav?.querySelectorAll('li.year') ?? [])];
		expect(rows.map((row) => row.querySelectorAll('a.dot').length)).toEqual([3, 1, 1]);
		// 2026: November and October run together; April stands apart.
		expect(rows.map((row) => row.querySelectorAll('.run-start').length)).toEqual([1, 0, 0]);
		expect(rows[0]?.querySelectorAll('.dots > li')[2]?.classList.contains('run-start')).toBe(true);

		const dot = nav?.querySelector('a.dot');
		expect(dot?.getAttribute('href')).toBe(`#${timelineEntryId(11)}`);
		expect(dot?.getAttribute('aria-label')).toBe(`${sampleTimeline[0].title}, 2026-11-05`);
	});

	it('a dot takes the reader to its entry: the year opens, the entry takes focus and plays its highlight', async () => {
		const { container } = render(TimelineRailProbe, {
			props: { milestones: sampleTimeline, years, lead: '200vh' }
		});
		const band = container.querySelector<HTMLElement>('#timeline-year-2024');
		await expect.poll(() => band?.hasAttribute('data-folded')).toBe(true);
		const target = container.querySelector<HTMLElement>(`#${timelineEntryId(15)}`);
		const arrived = vi.fn();
		target?.addEventListener('timelinearrive', arrived);

		container
			.querySelector<HTMLAnchorElement>(`nav a.dot[href="#${timelineEntryId(15)}"]`)
			?.click();

		await expect.poll(() => band?.hasAttribute('data-folded')).toBe(false);
		await expect.poll(() => document.activeElement).toBe(target);
		expect(arrived).toHaveBeenCalledTimes(1);
		await expect.poll(() => target?.classList.contains('arrived')).toBe(true);
		// It comes to rest on screen.
		await expect
			.poll(() => {
				const box = target?.getBoundingClientRect();
				return box ? box.top >= 0 && box.top < window.innerHeight : false;
			})
			.toBe(true);
		window.scrollTo(0, 0);
	});

	it('a year link opens the band it lands on', async () => {
		const { container } = render(TimelineRailProbe, {
			props: { milestones: sampleTimeline, years, lead: '200vh' }
		});
		const band = container.querySelector<HTMLElement>('#timeline-year-2024');
		await expect.poll(() => band?.hasAttribute('data-folded')).toBe(true);

		container.querySelector<HTMLAnchorElement>('nav a[href="#timeline-year-2024"]')?.click();

		await expect.poll(() => band?.hasAttribute('data-folded')).toBe(false);
		window.scrollTo(0, 0);
	});
});
