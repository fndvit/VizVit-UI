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
		expect(door.textContent?.trim()).toBe('aqli.example.org/index ↗');
		expect(door.querySelector('.visually-hidden')).not.toBeNull();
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

	it('without a screenshot is the address as a small card', () => {
		const { container } = render(PagePreview, { props: { href } });
		const door = link(container);

		expect(door.classList.contains('pictured')).toBe(false);
		expect(door.querySelector('.address')?.textContent).toBe('aqli.example.org/index ↗');
		expect(door.querySelector('.visually-hidden')).toBeNull();
	});
});
