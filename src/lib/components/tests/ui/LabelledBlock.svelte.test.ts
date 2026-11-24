import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import LabelledBlockProbe from './LabelledBlockProbe.svelte';
// The components read the package's tokens (a rule's hue, the sticky offset):
// without the sheet a `var()` is invalid and the rule it sits in is dropped.
import '../../../styles/tokens.css';

const parts = (root: ParentNode) => ({
	block: root.querySelector<HTMLElement>('.labelled-block')!,
	label: root.querySelector<HTMLElement>('.label')!,
	body: root.querySelector<HTMLElement>('.body')!
});

describe('LabelledBlock', () => {
	it('names the block before its content, in the document, on either side', () => {
		for (const side of ['left', 'right'] as const) {
			const { container } = render(LabelledBlockProbe, { props: { side } });
			const { block, label, body } = parts(container);
			expect([...block.children]).toEqual([label, body]);
			expect(label.textContent?.trim()).toBe('Agreements');
			expect(body.querySelectorAll('li')).toHaveLength(2);
		}
	});

	it('draws the label and the rule on the side asked for', () => {
		const left = parts(render(LabelledBlockProbe, { props: { side: 'left' } }).container);
		expect(left.label.getBoundingClientRect().left).toBeLessThan(
			left.body.getBoundingClientRect().left
		);
		expect(parseFloat(getComputedStyle(left.body).borderLeftWidth)).toBeGreaterThan(0);
		expect(parseFloat(getComputedStyle(left.body).borderRightWidth)).toBe(0);

		const right = parts(render(LabelledBlockProbe, { props: { side: 'right' } }).container);
		expect(right.label.getBoundingClientRect().left).toBeGreaterThan(
			right.body.getBoundingClientRect().left
		);
		expect(parseFloat(getComputedStyle(right.body).borderRightWidth)).toBeGreaterThan(0);
	});

	it('reads the label towards the block: up on the left, down on the right', () => {
		const left = render(LabelledBlockProbe, { props: { side: 'left' } });
		const right = render(LabelledBlockProbe, { props: { side: 'right' } });
		expect(left.container.querySelector('.vertical-label')?.classList.contains('up')).toBe(true);
		expect(right.container.querySelector('.vertical-label')?.classList.contains('down')).toBe(true);
	});

	it('paints label and rule in one hue per tone, and the tones differ', () => {
		const hues = (['navy', 'magenta', 'teal'] as const).map((tone) => {
			const { label, body } = parts(render(LabelledBlockProbe, { props: { tone } }).container);
			expect(getComputedStyle(body).borderLeftColor).toBe(getComputedStyle(label).color);
			return getComputedStyle(label).color;
		});
		expect(new Set(hues).size).toBe(3);
	});

	it('makes the label a link when given a destination', () => {
		const { container } = render(LabelledBlockProbe, { props: { href: '/transparency' } });
		expect(container.querySelector('.label a')?.getAttribute('href')).toBe('/transparency');
	});
});
