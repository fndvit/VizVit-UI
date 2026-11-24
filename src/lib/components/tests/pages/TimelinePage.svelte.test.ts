import { page as browser } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import type { MilestoneData } from '../../../content/types.js';
import { MILESTONE_KINDS } from '../../../content/types.js';
import { samplePageCopy, sampleTimeline } from '../../../fixtures.js';
import TimelinePage from '../../pages/TimelinePage.svelte';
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

const content = samplePageCopy('timeline');
const query = { kind: null, category: null, format: 'expanded' as const };
const props = { content, milestones: sampleTimeline, query, replaceUrl: () => {} };

describe('TimelinePage, read-only', () => {
	it('titles itself from the copy heading and renders the rail, a chip per kind, the switch and the scrubber', async () => {
		const { container } = mountPage(TimelinePage, { props });
		const page = host(container);

		await expect.poll(() => document.title).toBe(`${content.heading} — ViT`);
		expect(textOf(page, 'h1')).toEqual([content.heading]);
		expect(page.querySelectorAll('.rail article')).toHaveLength(sampleTimeline.length);
		expect(page.querySelectorAll('.chips button')).toHaveLength(MILESTONE_KINDS.length);
		expect(textOf(page, '[role="radio"]')).toEqual(['Ampliat', 'Breu']);
		expect(textOf(page, 'nav a.year-link')).toEqual(['2026', '2025', '2024']);
		// A dot per entry, each named by its entry.
		const dots = [...page.querySelectorAll('nav a.dot')];
		expect(dots).toHaveLength(sampleTimeline.length);
		expect(dots[0]?.getAttribute('aria-label')).toBe(`${sampleTimeline[0].title}, 05/11/2026`);
	});

	it('filters from the server-parsed query, opens every year it keeps, and shows the area as a chip to clear', async () => {
		const replaceUrl = vi.fn();
		const { container } = mountPage(TimelinePage, {
			props: {
				...props,
				replaceUrl,
				query: { kind: 'appearance', category: 'education', format: 'short' }
			}
		});
		const page = host(container);

		expect(textOf(page, '.rail h3')).toEqual([
			'Xerrada a Visualizing Climate 2026',
			'Hackathon: humans in the loop'
		]);
		// A filter never folds a year: what it keeps may all be old.
		await new Promise((resolve) => setTimeout(resolve, 150));
		expect(page.querySelector('[data-folded]')).toBeNull();
		// Short: the text is there, under its title; the pictures are not.
		expect(page.querySelector('.rail .body')).not.toBeNull();
		expect(page.querySelector('.rail .pictures')).toBeNull();

		await browser.getByRole('button', { name: 'Educació ×' }).click();
		await expect
			.poll(() => replaceUrl.mock.calls)
			.toEqual([['/timeline?kind=appearance&format=short']]);
		expect(page.querySelector('.area')).toBeNull();
	});

	it('shows the empty state when nothing matches', () => {
		const { container } = mountPage(TimelinePage, {
			props: { ...props, query: { kind: 'passion', category: 'press', format: 'expanded' } }
		});
		expect(host(container).querySelector('.rail')).toBeNull();
		expect(textOf(host(container), '.empty')).toEqual([
			'No hem trobat cap fita amb aquests criteris.'
		]);
	});

	it('mirrors a chip and the format switch into the URL through the host write', async () => {
		const replaceUrl = vi.fn();
		const { container } = mountPage(TimelinePage, { props: { ...props, replaceUrl } });

		await browser.getByRole('button', { name: 'Projectes propis' }).click();
		await expect.poll(() => replaceUrl.mock.calls).toEqual([['/timeline?kind=passion']]);
		expect(host(container).querySelectorAll('.rail article')).toHaveLength(1);

		await browser.getByRole('radio', { name: 'Breu' }).click();
		await expect
			.poll(() => replaceUrl.mock.calls.at(-1))
			.toEqual(['/timeline?kind=passion&format=short']);
	});

	it('renders zero editing affordances, and byte-identically whether or not descriptors are passed', () => {
		const bare = mountPage(TimelinePage, { props });
		const described = mountPage(TimelinePage, {
			props: {
				...props,
				edit: { copy: copyEditFor('timeline'), milestones: { entity: 'milestones' } }
			},
			config: { messageEdit }
		});

		expect(host(bare.container).querySelectorAll(AFFORDANCES)).toHaveLength(0);
		expect(host(described.container).innerHTML).toBe(host(bare.container).innerHTML);
	});
});

describe('TimelinePage, editing', () => {
	it('routes the heading, asks milestoneFor per row, renders the add slots and opens the kind chips as wording', () => {
		const milestoneFor = rowSpy<MilestoneData>();
		const { container } = mountPage(TimelinePage, {
			props: {
				...props,
				edit: {
					copy: copyEditFor('timeline'),
					milestoneFor,
					milestones: { entity: 'milestones' }
				}
			},
			adapter: fullAdapter(),
			config: { messageEdit }
		});
		const page = host(container);

		expect(labelOf(page, 'h1')).toBe('Bloc heading');
		expect(milestoneFor.mock.calls.map(([row]) => row.id).sort()).toEqual(
			sampleTimeline.map((row) => row.id).sort()
		);
		expect(page.querySelectorAll('.rail button.add')).toHaveLength(sampleTimeline.length + 1);
		expect(page.querySelectorAll('.chips .action-label')).toHaveLength(MILESTONE_KINDS.length);
	});

	it('keeps the rail (and its add slot) when a filter leaves nothing, so an editor can add the first', () => {
		const { container } = mountPage(TimelinePage, {
			props: {
				...props,
				query: { kind: 'passion', category: 'press', format: 'expanded' },
				edit: { milestones: { entity: 'milestones' } }
			},
			adapter: fullAdapter()
		});
		expect(host(container).querySelectorAll('.rail button.add')).toHaveLength(1);
	});
});
