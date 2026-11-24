import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { SCATTER_PRESETS } from '../../ui/scatter-presets.js';
import ScatterProbe from './ScatterProbe.svelte';
// The components read the package's tokens (a rule's hue, the sticky offset):
// without the sheet a `var()` is invalid and the rule it sits in is dropped.
import '../../../styles/tokens.css';

const items = [
	{ id: 'a', title: 'Developing data and visual literacy' },
	{ id: 'b', title: 'Greater transparency on public data' },
	{ id: 'c', title: 'Reference for good practices' },
	{ id: 'd', title: 'A fourth point' }
];

afterEach(async () => {
	await page.viewport(1280, 800);
});

describe('Scatter', () => {
	it('is a real list, in the items’ order, each handed its index', () => {
		const { container } = render(ScatterProbe, { props: { items, label: 'Mission' } });
		const list = container.querySelector('ul.scatter')!;
		expect(list.getAttribute('aria-label')).toBe('Mission');
		const rows = [...list.querySelectorAll(':scope > li')];
		expect(rows.map((row) => row.textContent?.trim())).toEqual(items.map((item) => item.title));
		expect(rows.map((row) => row.querySelector('p')?.dataset.index)).toEqual(['0', '1', '2', '3']);
	});

	it('renders an ordered list when the order is a fact', () => {
		const { container } = render(ScatterProbe, { props: { items, as: 'ol' } });
		expect(container.querySelector('ol.scatter')).not.toBeNull();
		expect(container.querySelector('ul')).toBeNull();
	});

	it('places each item by the preset, and goes round it for a longer list', () => {
		const { container } = render(ScatterProbe, { props: { items, preset: 'trio' } });
		const rows = [...container.querySelectorAll<HTMLElement>('.scatter > li')];
		const run = SCATTER_PRESETS.trio;
		expect(rows.map((row) => row.style.getPropertyValue('--scatter-col'))).toEqual(
			[run[0], run[1], run[2], run[0]].map((place) => String(place.col))
		);
		expect(rows.map((row) => row.style.getPropertyValue('--scatter-shift'))).toEqual(
			[run[0], run[1], run[2], run[0]].map((place) => `${place.shift}rem`)
		);
	});

	it('is off the grid on a wide screen: the items start at different edges', async () => {
		await page.viewport(1280, 800);
		const { container } = render(ScatterProbe, { props: { items: items.slice(0, 3) } });
		const lefts = [...container.querySelectorAll('.scatter > li')].map((row) =>
			Math.round(row.getBoundingClientRect().left)
		);
		expect(new Set(lefts).size).toBe(3);
	});

	it('is one column with no nudges on a narrow screen', async () => {
		await page.viewport(600, 800);
		const { container } = render(ScatterProbe, {
			props: { items: items.slice(0, 3), width: '100%' }
		});
		const rows = [...container.querySelectorAll<HTMLElement>('.scatter > li')];
		expect(new Set(rows.map((row) => Math.round(row.getBoundingClientRect().left))).size).toBe(1);
		expect(rows.map((row) => getComputedStyle(row).marginTop)).toEqual(['0px', '0px', '0px']);
		const tops = rows.map((row) => row.getBoundingClientRect().top);
		expect(tops).toEqual([...tops].sort((a, b) => a - b));
	});
});
