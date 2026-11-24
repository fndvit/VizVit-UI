import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import PageDecor from '../../ui/PageDecor.svelte';
import { pageDecor } from '../../ui/page-decor-presets.js';
// The components read the package's tokens (a rule's hue, the sticky offset):
// without the sheet a `var()` is invalid and the rule it sits in is dropped.
import '../../../styles/tokens.css';

describe('PageDecor', () => {
	it('draws one mosaic per cluster of the preset, on the margin it names', () => {
		const { container } = render(PageDecor, { props: { preset: 'transparency' } });
		const clusters = [...container.querySelectorAll<HTMLElement>('.cluster')];
		const expected = pageDecor('transparency');

		expect(clusters).toHaveLength(expected.length);
		expect(
			clusters.map((cluster) => (cluster.classList.contains('left') ? 'left' : 'right'))
		).toEqual(expected.map((cluster) => cluster.side));
		for (const cluster of clusters) expect(cluster.querySelectorAll('svg.mosaic')).toHaveLength(1);
	});

	it('is décor: hidden from assistive technology, and lets every click through', () => {
		const { container } = render(PageDecor, { props: { preset: 'who-we-are' } });
		const layer = container.querySelector<HTMLElement>('.page-decor')!;
		expect(layer.getAttribute('aria-hidden')).toBe('true');
		expect(getComputedStyle(layer).pointerEvents).toBe('none');
		expect(getComputedStyle(layer).position).toBe('absolute');
	});

	it('draws the same picture twice — the seeds are fixed', () => {
		const a = render(PageDecor, { props: { preset: 'get-involved' } });
		const b = render(PageDecor, { props: { preset: 'get-involved' } });
		const tiles = (root: ParentNode) =>
			[...root.querySelectorAll('g.tile')].map((tile) => tile.outerHTML);
		expect(tiles(a.container).length).toBeGreaterThan(0);
		expect(tiles(a.container)).toEqual(tiles(b.container));
	});

	it('sizes a cluster from its cells and --vit-decor-tile', async () => {
		await page.viewport(1280, 800);
		const { container } = render(PageDecor, { props: { preset: 'timeline' } });
		const [cluster] = pageDecor('timeline');
		const box = container.querySelector<HTMLElement>('.cluster')!;
		container.style.setProperty('--vit-decor-tile', '10px');
		expect(box.getBoundingClientRect().width).toBe(cluster!.cols * 10);
		expect(box.getBoundingClientRect().height).toBe(cluster!.rows * 10);
	});

	it('is gone where the page has no margins', async () => {
		await page.viewport(700, 800);
		const { container } = render(PageDecor, { props: { preset: 'who-we-are' } });
		expect(getComputedStyle(container.querySelector('.page-decor')!).display).toBe('none');
		await page.viewport(1280, 800);
	});

	it('renders an empty layer for a page with no décor', () => {
		const { container } = render(PageDecor, { props: { preset: 'project' } });
		expect(container.querySelectorAll('.cluster')).toHaveLength(0);
		expect(container.querySelector('.page-decor')).not.toBeNull();
	});
});
