import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import ArrowLink from '../../ui/ArrowLink.svelte';

describe('ArrowLink', () => {
	it('is one link: the sentence with its bold run, and a drawn arrow the reader never hears', () => {
		const { container } = render(ArrowLink, {
			props: { href: '/weeklies', text: 'A les **weeklies**' }
		});

		const link = container.querySelector('a')!;
		expect(link.getAttribute('href')).toBe('/weeklies');
		expect(link.textContent?.replace(/\s+/g, ' ').trim()).toBe('A les weeklies');
		expect(link.querySelector('strong')?.textContent).toBe('weeklies');
		const arrow = link.querySelector('.arrow')!;
		expect(arrow.closest('[aria-hidden="true"]')).not.toBeNull();
		expect(arrow.textContent).toBe('');
		expect(container.querySelectorAll('a')).toHaveLength(1);
	});

	it('opens an external destination as an external link, and renders no destination for anything else', () => {
		const external = render(ArrowLink, {
			props: { href: 'https://example.org/eina', text: 'A l’**eina**' }
		});
		const a = external.container.querySelector('a')!;
		expect(a.getAttribute('href')).toBe('https://example.org/eina');
		expect(a.getAttribute('rel')).toBe('external noopener');

		const hostile = render(ArrowLink, { props: { href: 'javascript:alert(1)', text: 'x' } });
		expect(hostile.container.querySelector('a')?.getAttribute('href') ?? null).toBeNull();
	});

	// The review's rule: the arrow and the text are never apart. In a column
	// too narrow for the sentence, the arrow sits on the LAST line, right
	// after the last word — not alone on a line of its own, not beside the
	// middle of a wrapped block.
	it.each([9, 14, 40])('keeps the arrow on the line of the last word in a %irem column', (rem) => {
		const host = document.createElement('div');
		host.style.width = `${rem}rem`;
		document.body.append(host);
		const { container } = render(ArrowLink, {
			target: host,
			props: { href: '/timeline', text: 'To our **lab timeline** and its many years' }
		});

		const link = container.querySelector('a')!;
		const arrow = link.querySelector<HTMLElement>('.arrow')!.getBoundingClientRect();
		// The last word's own box: the last text node before the tail.
		const walker = document.createTreeWalker(link, NodeFilter.SHOW_TEXT);
		let lastText: Text | null = null;
		for (let node = walker.nextNode(); node; node = walker.nextNode()) {
			if (node.textContent?.trim()) lastText = node as Text;
		}
		const range = document.createRange();
		const content = lastText!.textContent!;
		range.setStart(lastText!, content.trimEnd().lastIndexOf(' ') + 1);
		range.setEnd(lastText!, content.trimEnd().length);
		const word = range.getBoundingClientRect();

		expect(arrow.width).toBeGreaterThan(40);
		const middle = arrow.top + arrow.height / 2;
		expect(middle).toBeGreaterThan(word.top);
		expect(middle).toBeLessThan(word.bottom);
		expect(arrow.left).toBeGreaterThanOrEqual(word.right - 1);
		expect(arrow.left - word.right).toBeLessThan(24);
		host.remove();
	});
});
