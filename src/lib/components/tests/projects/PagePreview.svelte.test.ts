import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import PagePreview from '../../projects/PagePreview.svelte';
import '../../../styles/tokens.css';
import '../../../styles/base.css';

const href = 'https://aqli.example.org/index';
const link = (root: ParentNode): HTMLAnchorElement => root.querySelector('a.page-preview')!;

describe('PagePreview', () => {
	it('is an outbound link to the live page, named by its address', () => {
		const { container } = render(PagePreview, {
			props: { href, imageUrl: '/images/placeholders/portrait.svg' }
		});
		const door = link(container);

		expect(door.getAttribute('href')).toBe(href);
		expect(door.getAttribute('rel')).toBe('external noopener');
		expect(door.classList.contains('pictured')).toBe(true);
		expect(door.querySelector('.visually-hidden')?.textContent).toBe('aqli.example.org/index ↗');
	});

	it('stays in view beside the story', () => {
		const { container } = render(PagePreview, {
			props: { href, imageUrl: '/images/placeholders/portrait.svg' }
		});
		// The test viewport is narrow, where the door lies after the story and
		// is not sticky; the rule itself is asserted where it applies.
		const position = getComputedStyle(link(container)).position;
		expect(position).toBe(window.matchMedia('(max-width: 900px)').matches ? 'static' : 'sticky');
	});

	it('answers the pointer in place: a mask naming the address, nothing travelling', () => {
		const { container } = render(PagePreview, {
			props: { href, imageUrl: '/images/placeholders/portrait.svg' }
		});
		const door = link(container);
		const mask = door.querySelector<HTMLElement>('.mask')!;

		expect(mask.getAttribute('aria-hidden')).toBe('true');
		expect(mask.textContent?.trim()).toBe('aqli.example.org/index ↗');
		expect(getComputedStyle(mask).opacity).toBe('0');
		expect(getComputedStyle(door).transitionProperty).not.toContain('transform');
		expect(getComputedStyle(door.querySelector('.screen')!).transform).toBe('none');
	});

	it('without a screenshot keeps the tall frame as a grey placeholder, the address under it', () => {
		const { container } = render(PagePreview, { props: { href } });
		const door = link(container);

		expect(door.classList.contains('pictured')).toBe(false);
		expect(door.querySelector('.screen .placeholder')).not.toBeNull();
		expect(door.querySelector('.screen img')).toBeNull();
		expect(door.querySelector('.address')?.textContent).toBe('aqli.example.org/index ↗');
		expect(door.querySelector('.visually-hidden')).toBeNull();
	});

	it('without a destination is the frame alone, and no link', () => {
		const { container } = render(PagePreview, { props: {} });

		expect(container.querySelector('a')).toBeNull();
		expect(container.querySelector('div.page-preview .screen .placeholder')).not.toBeNull();
		expect(container.querySelector('.mask')).toBeNull();
	});
});
