import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Nav from '../../layout/Nav.svelte';
import { defaultMessages as m } from '../../../config/messages.js';
import { SAMPLE_LINKS } from './links.js';
import NavConfigProbe from './NavConfigProbe.svelte';

/**
 * Current-page highlighting and the locale switcher both read the URL, which
 * comes in as a prop (tests, stories) or through UiConfig.url (apps).
 *
 * The link set itself belongs to site-chrome.svelte.test.ts; this covers what
 * Nav does with the URL it is given.
 */
function renderAt(url: string, account: { displayName: string } | null = null) {
	return render(Nav, { props: { links: SAMPLE_LINKS, url: new URL(url), account } });
}

const current = (root: ParentNode): string[] =>
	[...root.querySelectorAll<HTMLAnchorElement>('a[aria-current="page"]')].map(
		(a) => a.textContent?.trim() ?? ''
	);

describe('Nav', () => {
	it('opens with Home, and marks it — and only it — on the home page', () => {
		const { container } = renderAt('https://fundaciovit.org/');

		expect(container.querySelector('ul.links a')?.textContent?.trim()).toBe(m.nav_home());
		expect(current(container)).toEqual([m.nav_home()]);
	});

	// The review's rule: the page a reader is on is the bold entry, with no
	// rule under it — and it takes no more room than when it was not.
	it('shows the current entry in bold, not underlined, at the width it had', () => {
		const here = renderAt('https://fundaciovit.org/what-we-do');
		const link = here.container.querySelector<HTMLAnchorElement>(
			'ul.links a[aria-current="page"]'
		)!;
		const style = getComputedStyle(link);
		expect(Number(style.fontWeight)).toBeGreaterThanOrEqual(700);
		expect(style.textDecorationLine).toBe('none');
		expect(parseFloat(style.borderBottomWidth) || 0).toBe(0);
		const width = link.getBoundingClientRect().width;
		const href = link.getAttribute('href');
		here.unmount();

		const away = renderAt('https://fundaciovit.org/');
		const same = away.container.querySelector<HTMLAnchorElement>(`ul.links a[href="${href}"]`)!;
		expect(Number(getComputedStyle(same).fontWeight)).toBeLessThan(700);
		expect(same.getBoundingClientRect().width).toBeCloseTo(width, 0);
	});

	it('keeps the mark at the left and every other entry at the right', async () => {
		const narrow = { width: window.innerWidth, height: window.innerHeight };
		await page.viewport(1280, 800);
		const { container } = renderAt('https://fundaciovit.org/');
		const bar = container.querySelector('nav')!.getBoundingClientRect();
		const logo = container.querySelector('.logo')!.getBoundingClientRect();
		const links = container.querySelector('ul.links')!.getBoundingClientRect();
		const last = [...container.querySelectorAll('.menu > ul')].at(-1)!.getBoundingClientRect();

		expect(logo.left - bar.left).toBeLessThan(40);
		expect(links.left).toBeGreaterThan(bar.left + bar.width / 3);
		expect(bar.right - last.right).toBeLessThan(40);
		await page.viewport(narrow.width, narrow.height);
	});

	it('marks the section a page belongs to', () => {
		const { container } = renderAt('https://fundaciovit.org/what-we-do');

		expect(current(container)).toHaveLength(1);
	});

	// /what-we-do stays current on /what-we-do/<slug> — the reason isPathUnder
	// exists rather than an equality check.
	it('keeps the section current on a nested page', () => {
		const nested = renderAt('https://fundaciovit.org/what-we-do/dades-obertes');
		const parent = renderAt('https://fundaciovit.org/what-we-do');

		expect(current(nested.container)).toEqual(current(parent.container));
		expect(current(nested.container)).toHaveLength(1);
	});

	// Nav renders in the root layout and is never remounted, so isMenuOpen
	// survives navigation unless something closes it.
	it('closes the mobile menu when the reader navigates', async () => {
		const screen = renderAt('https://fundaciovit.org/');
		const toggle = page.getByRole('button', { name: m.nav_menuLabel() });

		await toggle.click();
		await expect.element(toggle).toHaveAttribute('aria-expanded', 'true');

		await screen.rerender({
			links: SAMPLE_LINKS,
			url: new URL('https://fundaciovit.org/weeklies'),
			account: null
		});

		// Otherwise the menu stays open over the page just navigated to, still
		// asserting aria-expanded, with the whole of it to tab back through.
		await expect.element(toggle).toHaveAttribute('aria-expanded', 'false');
	});

	it('does not mark a section current from a same-prefix sibling', () => {
		// '/what-we-do-not' must not match '/what-we-do'.
		const { container } = renderAt('https://fundaciovit.org/what-we-do-not');

		expect(current(container)).toEqual([]);
	});

	// The de-localization itself belongs to the app (UiConfig.canonicalPathname);
	// this pins that Nav highlights through whatever the config answers.
	it('reads the current path through the config canonicalPathname', () => {
		const localized = render(NavConfigProbe, {
			props: { links: SAMPLE_LINKS, url: new URL('https://fundaciovit.org/en/what-we-do') }
		});
		const base = renderAt('https://fundaciovit.org/what-we-do');

		expect(current(localized.container)).toEqual(current(base.container));
		expect(current(localized.container)).toHaveLength(1);
	});

	it('keeps the query string on the locale switcher links', () => {
		const { container } = renderAt('https://fundaciovit.org/weeklies?q=dades&page=2');

		const localeLinks = [...container.querySelectorAll<HTMLAnchorElement>('ul.locales a')];
		expect(localeLinks.length).toBeGreaterThan(0);
		for (const link of localeLinks) {
			expect(new URL(link.href).search).toBe('?q=dades&page=2');
		}
	});

	it('draws no language switcher for a host that offers one language', () => {
		const one = render(NavConfigProbe, {
			props: { links: SAMPLE_LINKS, url: new URL('https://fundaciovit.org/en/'), locales: ['en'] }
		});

		expect(one.container.querySelector('ul.locales')).toBeNull();
		// The rest of the bar is untouched.
		expect(one.container.querySelectorAll('ul.links a').length).toBe(SAMPLE_LINKS.length + 1);
	});

	it('marks the account item current on the account page', () => {
		const { container } = renderAt('https://fundaciovit.org/account', { displayName: 'Membre' });

		expect(current(container)).toContain('Membre');
	});
});
