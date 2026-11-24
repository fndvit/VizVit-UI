import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { RAIL_TRAVEL } from '../../ui/section-rail.js';
import StickySectionTitleProbe from './StickySectionTitleProbe.svelte';
// The components read the package's tokens (the sticky offset, the rail's
// type size): without the sheet a `var()` is invalid and its rule is dropped.
import '../../../styles/tokens.css';

afterEach(async () => {
	window.scrollTo(0, 0);
	await page.viewport(1280, 800);
});

/** Two frames: the scroll event's, and the group's own paint. */
const painted = async (): Promise<void> => {
	for (let frame = 0; frame < 3; frame++) {
		await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
	}
};

async function scrollBy(element: Element, past: number): Promise<void> {
	window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY + past);
	await painted();
}

const shown = (element: HTMLElement): boolean => {
	const style = getComputedStyle(element);
	return style.visibility === 'visible' && Number(style.opacity) > 0;
};

describe('StickySectionTitle', () => {
	it('keeps the host’s heading as the section’s one name; the traveller is a hidden second drawing', async () => {
		const { container } = render(StickySectionTitleProbe);

		await expect
			.element(page.getByRole('heading', { level: 2, name: 'Our collaborations' }))
			.toBeInTheDocument();
		expect(container.querySelectorAll('h2')).toHaveLength(1);
		const traveller = container.querySelector<HTMLElement>('.traveller')!;
		expect(traveller.getAttribute('aria-hidden')).toBe('true');
		expect(traveller.textContent?.trim()).toBe('Our collaborations');
	});

	it('at rest the heading is a heading and nothing stands on the rail', async () => {
		const { container } = render(StickySectionTitleProbe);
		await painted();
		expect(shown(container.querySelector<HTMLElement>('.traveller')!)).toBe(false);
		expect(getComputedStyle(container.querySelector('h2')!).opacity).toBe('1');
	});

	it('the heading starts at the section’s left edge and its content stands clear of the rail', async () => {
		const { container } = render(StickySectionTitleProbe);
		const section = container.querySelector('.sticky-section')!.getBoundingClientRect();
		const heading = container.querySelector('h2')!.getBoundingClientRect();
		const content = container.querySelector('.content')!.getBoundingClientRect();
		const intro = container.querySelector('.intro')!.getBoundingClientRect();
		expect(heading.left).toBe(section.left);
		expect(content.left).toBeGreaterThan(section.left + 20);
		expect(intro.left).toBe(content.left);
	});

	it('the title’s own words travel: level over the heading as it starts, turned and pinned once it is past', async () => {
		const { container } = render(StickySectionTitleProbe);
		const heading = container.querySelector<HTMLElement>('h2')!;
		const traveller = container.querySelector<HTMLElement>('.traveller')!;
		const section = container.querySelector('.sticky-section')!;

		// Mid-travel: out, between level and upright, in the heading's own face.
		const pin = parseFloat(getComputedStyle(container.querySelector('.probe')!).top);
		await scrollBy(heading, -pin - RAIL_TRAVEL.before / 2);
		expect(shown(traveller)).toBe(true);
		expect(getComputedStyle(heading).opacity).toBe('0');
		expect(getComputedStyle(traveller).fontFamily).toBe(getComputedStyle(heading).fontFamily);
		const mid = traveller.getBoundingClientRect();
		expect(mid.width).toBeGreaterThan(40);
		expect(mid.height).toBeGreaterThan(40);

		// Deep in the section: on its side, small and bold, at the left edge, near the top.
		await scrollBy(section, 1200);
		const pinned = traveller.getBoundingClientRect();
		expect(pinned.height).toBeGreaterThan(pinned.width * 2);
		expect(pinned.left).toBeCloseTo(section.getBoundingClientRect().left, 0);
		expect(pinned.top).toBeGreaterThanOrEqual(0);
		expect(pinned.top).toBeLessThan(200);
		expect(Number(getComputedStyle(traveller).fontWeight)).toBe(700);
		expect(pinned.height).toBeLessThan(heading.getBoundingClientRect().width);
		// The heading itself has left the screen, and is still the section's name.
		expect(heading.getBoundingClientRect().bottom).toBeLessThan(0);
		await expect
			.element(page.getByRole('heading', { level: 2, name: 'Our collaborations' }))
			.toBeInTheDocument();
	});

	it('scrolling back undoes the travel', async () => {
		const { container } = render(StickySectionTitleProbe);
		const section = container.querySelector('.sticky-section')!;
		await scrollBy(section, 1200);
		expect(shown(container.querySelector<HTMLElement>('.traveller')!)).toBe(true);

		window.scrollTo(0, 0);
		await painted();
		expect(shown(container.querySelector<HTMLElement>('.traveller')!)).toBe(false);
		expect(getComputedStyle(container.querySelector('h2')!).opacity).toBe('1');
	});

	it('a last section’s label leaves with the section’s end', async () => {
		const { container } = render(StickySectionTitleProbe);
		const section = container.querySelector('.sticky-section')!;
		await scrollBy(section, section.getBoundingClientRect().height - 20);
		const label = container.querySelector<HTMLElement>('.traveller')!.getBoundingClientRect();
		expect(label.bottom).toBeLessThanOrEqual(section.getBoundingClientRect().bottom + 1);
	});

	it('hands the rail over: the label becomes the next section’s words, then the next title is the one label', async () => {
		const { container } = render(StickySectionTitleProbe, { second: 'Our passion projects' });
		const [first, second] = container.querySelectorAll<HTMLElement>('.traveller');
		const nextHeading = container.querySelector<HTMLElement>('#passion-heading')!;
		const pin = parseFloat(getComputedStyle(container.querySelector('.probe')!).top);

		// Just before the next heading starts: the first label, whole.
		await scrollBy(nextHeading, -pin - RAIL_TRAVEL.before - 40);
		expect(shown(first)).toBe(true);
		expect(first.textContent).toBe('Our collaborations');
		expect(shown(second)).toBe(false);

		// Part-way through the next title's travel: the first label is turning into it.
		await scrollBy(nextHeading, -pin - RAIL_TRAVEL.before / 2);
		expect(first.textContent).not.toBe('Our collaborations');
		expect('Our passion projects'.startsWith(first.textContent!.slice(0, 3))).toBe(true);
		expect(shown(second)).toBe(true);

		// Past it: one label on the rail, the next section's.
		await scrollBy(nextHeading, 600);
		expect(shown(first)).toBe(false);
		expect(shown(second)).toBe(true);
		expect(second.textContent).toBe('Our passion projects');
		const pinned = second.getBoundingClientRect();
		expect(pinned.height).toBeGreaterThan(pinned.width * 2);

		// And back again.
		await scrollBy(nextHeading, -pin - RAIL_TRAVEL.before - 40);
		expect(first.textContent).toBe('Our collaborations');
		expect(shown(first)).toBe(true);
		expect(shown(second)).toBe(false);
	});

	it('still: an editing host’s heading never travels', async () => {
		const { container } = render(StickySectionTitleProbe, { still: true });
		await scrollBy(container.querySelector('.sticky-section')!, 1200);
		expect(shown(container.querySelector<HTMLElement>('.traveller')!)).toBe(false);
		expect(getComputedStyle(container.querySelector('h2')!).opacity).toBe('1');
	});

	it('where there is no margin to stand in, the heading stays a heading', async () => {
		await page.viewport(700, 800);
		const { container } = render(StickySectionTitleProbe);
		expect(getComputedStyle(container.querySelector('.rail')!).display).toBe('none');
		await scrollBy(container.querySelector('.sticky-section')!, 1200);
		expect(shown(container.querySelector<HTMLElement>('.traveller')!)).toBe(false);
		expect(container.querySelectorAll('h2')).toHaveLength(1);
	});
});
