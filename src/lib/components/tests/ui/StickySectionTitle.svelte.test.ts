import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import StickySectionTitleProbe from './StickySectionTitleProbe.svelte';
// The components read the package's tokens (a rule's hue, the sticky offset):
// without the sheet a `var()` is invalid and the rule it sits in is dropped.
import '../../../styles/tokens.css';

afterEach(async () => {
	window.scrollTo(0, 0);
	await page.viewport(1280, 800);
});

describe('StickySectionTitle', () => {
	it('keeps the host’s heading as the section’s one name', async () => {
		const { container } = render(StickySectionTitleProbe);

		await expect
			.element(page.getByRole('heading', { level: 2, name: 'Our collaborations' }))
			.toBeInTheDocument();
		expect(container.querySelectorAll('h2')).toHaveLength(1);
		// The pinned copy is a second drawing of the same words, not a second name.
		const rail = container.querySelector('.rail')!;
		expect(rail.getAttribute('aria-hidden')).toBe('true');
		expect(rail.textContent?.trim()).toBe('Our collaborations');
	});

	it('stands the label on its side at the left of the content', async () => {
		await page.viewport(1280, 800);
		const { container } = render(StickySectionTitleProbe);
		const label = container.querySelector('.vertical-label')!.getBoundingClientRect();
		const content = container.querySelector('.content')!.getBoundingClientRect();
		expect(label.height).toBeGreaterThan(label.width * 2);
		expect(label.right).toBeLessThanOrEqual(content.left);
	});

	it('pins the label while the section scrolls under it', async () => {
		await page.viewport(1280, 800);
		const { container } = render(StickySectionTitleProbe);
		const pinned = container.querySelector<HTMLElement>('.pinned')!;
		expect(getComputedStyle(pinned).position).toBe('sticky');

		const section = container.querySelector<HTMLElement>('.sticky-section')!;
		window.scrollTo(0, section.getBoundingClientRect().top + window.scrollY + 1200);
		await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));

		const top = pinned.getBoundingClientRect().top;
		expect(top).toBeGreaterThanOrEqual(0);
		expect(top).toBeLessThan(200);
		// …while the heading it repeats has left the screen.
		expect(container.querySelector('h2')!.getBoundingClientRect().bottom).toBeLessThan(0);
	});

	it('drops the rail where there is no margin to stand in', async () => {
		await page.viewport(700, 800);
		const { container } = render(StickySectionTitleProbe);
		expect(getComputedStyle(container.querySelector('.rail')!).display).toBe('none');
		expect(container.querySelectorAll('h2')).toHaveLength(1);
	});
});
