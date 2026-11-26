import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Footer from '../../layout/Footer.svelte';
import Nav from '../../layout/Nav.svelte';
import { SAMPLE_LINKS } from './links.js';

/**
 * Nav and Footer render whatever link set the app hands them — the foundation
 * site derives both from one siteLinks() so they cannot drift. This asserts
 * the two components render a given set faithfully, and that both name the
 * site from the config's one owner.
 */
const hrefs = (root: ParentNode, selector: string): string[] =>
	[...root.querySelectorAll<HTMLAnchorElement>(selector)].map((a) => new URL(a.href).pathname);

describe('site chrome', () => {
	it('renders the given link set in the nav', () => {
		const { container } = render(Nav, { props: { links: SAMPLE_LINKS } });

		expect(hrefs(container, 'ul.links a')).toEqual(['/', ...SAMPLE_LINKS.map((link) => link.href)]);
	});

	it('draws the networks the host gives the footer as icon links, and none without any', () => {
		const bare = render(Footer, { props: { links: SAMPLE_LINKS } });
		expect(bare.container.querySelector('.socials')).toBeNull();
		bare.unmount();

		const { container } = render(Footer, {
			props: {
				links: SAMPLE_LINKS,
				socials: [
					{ network: 'instagram', href: 'https://www.instagram.com/fndvit/' },
					{ network: 'linkedin', href: 'javascript:alert(1)' }
				]
			}
		});
		const profiles = [...container.querySelectorAll<HTMLAnchorElement>('.socials a')];
		// The one that is not an https destination is dropped, not linked.
		expect(profiles.map((a) => a.getAttribute('href'))).toEqual([
			'https://www.instagram.com/fndvit/'
		]);
		expect(profiles[0]?.getAttribute('aria-label')).toBe('Instagram');
		expect(profiles[0]?.getAttribute('rel')).toBe('external noopener');
		const icon = profiles[0]!.querySelector('svg')!;
		expect(icon.getAttribute('data-network')).toBe('instagram');
		// The glyph sits in a 30px ring, as the design draws each network.
		expect(icon.getBoundingClientRect().width).toBeGreaterThan(12);
		expect(profiles[0]!.getBoundingClientRect().width).toBe(30);
	});

	it('renders the same link set in the footer, after Home, and marks the current page', () => {
		const { container } = render(Footer, {
			props: { links: SAMPLE_LINKS, url: new URL('http://localhost/weeklies/una') }
		});

		expect(hrefs(container, 'footer ul.pages a')).toEqual([
			'/',
			...SAMPLE_LINKS.map((link) => link.href)
		]);
		expect(
			[...container.querySelectorAll('footer ul.pages a[aria-current="page"]')].map((a) =>
				a.getAttribute('href')
			)
		).toEqual(['/weeklies']);
	});

	it('names the site from the config default in the nav, and the foundation in the footer beside its mark', () => {
		const nav = render(Nav, { props: { links: SAMPLE_LINKS } });
		expect(nav.container.querySelector('.logo')?.textContent?.trim()).toBe('ViT');
		nav.unmount();

		const footer = render(Footer, { props: { links: SAMPLE_LINKS } });
		expect(footer.container.querySelector('a.mark svg.brand-mark')).not.toBeNull();
		expect(footer.container.querySelector('a.mark')?.getAttribute('aria-label')).toBe('Inici');
		expect(footer.container.querySelector('.name')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
			'Fundació Visualització per a la Transparència'
		);
		expect(
			[...footer.container.querySelectorAll('.name strong')].map((s) => s.textContent)
		).toEqual(['Visualització', 'Transparència']);
	});
});
