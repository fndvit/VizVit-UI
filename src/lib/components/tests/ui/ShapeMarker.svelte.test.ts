import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import ShapeMarker from '../../ui/ShapeMarker.svelte';
import { SHAPE_MARKERS, tileShape } from '../../ui/tile-shapes.js';
// The components read the package's tokens (a rule's hue, the sticky offset):
// without the sheet a `var()` is invalid and the rule it sits in is dropped.
import '../../../styles/tokens.css';

describe('ShapeMarker', () => {
	it('draws every marker of the vocabulary as décor a reader never hears', () => {
		for (const marker of SHAPE_MARKERS) {
			const { container } = render(ShapeMarker, { props: { marker } });
			const svg = container.querySelector('svg')!;
			expect(svg.getAttribute('aria-hidden')).toBe('true');
			expect(svg.getAttribute('viewBox')).toBe('0 0 100 100');
			expect(svg.dataset.marker).toBe(marker);
			expect(svg.querySelectorAll('.shape')).toHaveLength(1);
		}
	});

	it('is a tile of the mosaic: the path `tile-shapes` gives both', () => {
		const quarter = render(ShapeMarker, { props: { marker: 'quarter-navy' } });
		const shape = tileShape('quarter');
		expect(shape.tag).toBe('path');
		expect(quarter.container.querySelector('path.shape')?.getAttribute('d')).toBe(
			shape.tag === 'path' ? shape.d : ''
		);
	});

	it('wears its tone, and fills the hatching from a pattern keyed on the tone', () => {
		const disc = render(ShapeMarker, { props: { marker: 'disc-cream' } });
		expect(disc.container.querySelector('svg')?.classList.contains('cream')).toBe(true);
		expect(disc.container.querySelector('pattern')).toBeNull();

		const hatch = render(ShapeMarker, { props: { marker: 'hatch-magenta' } });
		const again = render(ShapeMarker, { props: { marker: 'hatch-magenta' } });
		const id = hatch.container.querySelector('pattern')?.id;
		expect(id).toBe('vit-marker-hatch-magenta');
		expect(again.container.querySelector('pattern')?.id).toBe(id);
		expect(hatch.container.querySelector('rect.shape')?.getAttribute('fill')).toBe(`url(#${id})`);
	});

	it('turns by quarter turns about its centre', () => {
		const still = render(ShapeMarker, { props: { marker: 'triangle-navy' } });
		expect(still.container.querySelector('g')?.getAttribute('transform')).toBeNull();
		const turned = render(ShapeMarker, { props: { marker: 'triangle-navy', turn: 2 } });
		expect(turned.container.querySelector('g')?.getAttribute('transform')).toBe(
			'rotate(180 50 50)'
		);
	});

	it('takes its size from --vit-marker-size', () => {
		const { container } = render(ShapeMarker, { props: { marker: 'square-navy' } });
		const svg = container.querySelector('svg')!;
		container.style.setProperty('--vit-marker-size', '40px');
		expect(svg.getBoundingClientRect().width).toBe(40);
		expect(svg.getBoundingClientRect().height).toBe(40);
	});
});
