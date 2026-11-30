import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import VerticalLabel from '../../ui/VerticalLabel.svelte';
// The components read the package's tokens (a rule's hue, the sticky offset):
// without the sheet a `var()` is invalid and the rule it sits in is dropped.
import '../../../styles/tokens.css';

const label = (root: ParentNode): HTMLElement => root.querySelector('.vertical-label')!;

describe('VerticalLabel', () => {
	it('stands on its side: taller than wide, in the box the layout gives it', () => {
		const { container } = render(VerticalLabel, { props: { text: 'Agreements' } });
		const box = label(container).getBoundingClientRect();
		expect(getComputedStyle(label(container)).writingMode).toBe('vertical-rl');
		expect(box.height).toBeGreaterThan(box.width * 2);
	});

	it('is upper-case by default and keeps its own case when asked', () => {
		const caps = render(VerticalLabel, { props: { text: 'Agreements' } });
		expect(getComputedStyle(label(caps.container)).textTransform).toBe('uppercase');
		// The text itself is untouched: a screen reader gets the word, not letters.
		expect(label(caps.container).textContent?.trim()).toBe('Agreements');

		const plain = render(VerticalLabel, { props: { text: 'Our collaborations', caps: false } });
		expect(getComputedStyle(label(plain.container)).textTransform).toBe('none');
	});

	it('reads upwards by default and downwards for a right-hand edge', () => {
		const up = render(VerticalLabel, { props: { text: 'Grants' } });
		const down = render(VerticalLabel, { props: { text: 'Contracts', reads: 'down' } });
		expect(getComputedStyle(label(up.container)).transform).not.toBe('none');
		expect(getComputedStyle(label(down.container)).transform).toBe('none');
	});

	it('renders bold runs, and is no link without a destination', () => {
		const { container } = render(VerticalLabel, {
			props: { text: 'Back to **What we do**', caps: false }
		});
		expect(container.querySelector('strong')?.textContent).toBe('What we do');
		expect(container.querySelector('a')).toBeNull();
	});

	it('is one link with a drawn arrow when it has a destination', () => {
		const { container } = render(VerticalLabel, {
			props: { text: 'Back to **What we do**', href: '/what-we-do', caps: false }
		});
		const links = container.querySelectorAll('a');
		expect(links).toHaveLength(1);
		expect(links[0]!.getAttribute('href')).toBe('/what-we-do');
		expect(links[0]!.textContent?.replace(/\s+/g, ' ').trim()).toBe('Back to What we do');
		expect(links[0]!.querySelector('.arrow')?.getAttribute('aria-hidden')).toBe('true');
	});

	it('opens an external destination as external, and emits no destination for anything else', () => {
		const external = render(VerticalLabel, {
			props: { text: 'GitHub', href: 'https://example.org/repo' }
		});
		const a = external.container.querySelector('a')!;
		expect(a.getAttribute('href')).toBe('https://example.org/repo');
		expect(a.getAttribute('rel')).toBe('external noopener');

		const hostile = render(VerticalLabel, { props: { text: 'x', href: 'javascript:alert(1)' } });
		expect(hostile.container.querySelector('a')?.getAttribute('href') ?? null).toBeNull();
	});
});
