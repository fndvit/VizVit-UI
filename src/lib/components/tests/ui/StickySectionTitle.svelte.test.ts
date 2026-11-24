import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { HANDOVER_GONE, RAIL_TRAVEL } from '../../ui/section-rail.js';
import StickySectionTitleProbe from './StickySectionTitleProbe.svelte';
// The components read the package's tokens (the sticky offset, the rail's
// type size): without the sheet a `var()` is invalid and its rule is dropped.
import '../../../styles/tokens.css';

afterEach(async () => {
	window.scrollTo(0, 0);
	await page.viewport(1280, 800);
});

const frame = (): Promise<void> => new Promise((resolve) => requestAnimationFrame(() => resolve()));

/** Everything the group paints, as one string: equal twice running means nothing moved. */
const drawing = (): string =>
	[...document.querySelectorAll<HTMLElement>('.traveller, .glyph, .rail-tiles, .rail-tile, h2')]
		.map((node) => `${node.style.transform}|${node.style.opacity}|${node.style.visibility}`)
		.join(';');

/**
 * The title glides: wait until nothing is in flight and the drawing has stood
 * still for a few frames. (Stillness alone is not rest: an ease barely moves
 * in its first frames.)
 */
async function settled(): Promise<void> {
	await frame();
	await frame();
	let still = 0;
	let before = drawing();
	for (let waited = 0; waited < 600 && still < 4; waited++) {
		await frame();
		const now = drawing();
		const flying = document.querySelector('.traveller.moving') !== null;
		still = now === before && !flying ? still + 1 : 0;
		before = now;
	}
	expect(still, 'the travel never came to rest').toBeGreaterThanOrEqual(4);
}

async function scrollBy(element: Element, past: number): Promise<void> {
	window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY + past);
	await settled();
}

const shown = (element: HTMLElement): boolean => {
	const style = getComputedStyle(element);
	return style.visibility === 'visible' && Number(style.opacity) > 0;
};

const letters = (traveller: HTMLElement, row: 'light' | 'bold'): HTMLElement[] => [
	...traveller.querySelectorAll<HTMLElement>(`.row.${row} .glyph`)
];

const opacities = (traveller: HTMLElement, row: 'light' | 'bold'): number[] =>
	letters(traveller, row).map((letter) => Number(getComputedStyle(letter).opacity));

/** The box the drawn letters of one row cover. */
function ink(traveller: HTMLElement, row: 'light' | 'bold'): DOMRect {
	const boxes = letters(traveller, row)
		.filter((letter) => (letter.textContent ?? '').trim() !== '')
		.map((letter) => letter.getBoundingClientRect());
	const left = Math.min(...boxes.map((box) => box.left));
	const top = Math.min(...boxes.map((box) => box.top));
	const right = Math.max(...boxes.map((box) => box.right));
	const bottom = Math.max(...boxes.map((box) => box.bottom));
	return new DOMRect(left, top, right - left, bottom - top);
}

const pinLine = (container: Element): number =>
	parseFloat(getComputedStyle(container.querySelector('.probe')!).top);

describe('StickySectionTitle', () => {
	it('keeps the host’s heading as the section’s one name; the traveller is a hidden second drawing', async () => {
		const { container } = render(StickySectionTitleProbe);

		await expect
			.element(page.getByRole('heading', { level: 2, name: 'Our collaborations' }))
			.toBeInTheDocument();
		expect(container.querySelectorAll('h2')).toHaveLength(1);
		const traveller = container.querySelector<HTMLElement>('.traveller')!;
		expect(traveller.getAttribute('aria-hidden')).toBe('true');
		expect(traveller.getAttribute('data-label')).toBe('Our collaborations');
		expect(container.querySelector('.rail-tiles')?.getAttribute('aria-hidden')).toBe('true');
	});

	it('at rest the heading is a heading and nothing stands on the rail', async () => {
		const { container } = render(StickySectionTitleProbe);
		await settled();
		expect(shown(container.querySelector<HTMLElement>('.traveller')!)).toBe(false);
		expect(shown(container.querySelector<HTMLElement>('.rail-tiles')!)).toBe(false);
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

	it('as it sets out, the second drawing lies exactly over the heading’s own letters', async () => {
		const { container } = render(StickySectionTitleProbe);
		const heading = container.querySelector<HTMLElement>('h2')!;
		const traveller = container.querySelector<HTMLElement>('.traveller')!;

		// A hair into the travel: out, and still where the heading's ink is.
		await scrollBy(heading, -pinLine(container) - RAIL_TRAVEL.before + 3);
		expect(shown(traveller)).toBe(true);
		expect(getComputedStyle(heading).opacity).toBe('0');
		expect(getComputedStyle(traveller).fontFamily).toBe(getComputedStyle(heading).fontFamily);
		expect(
			letters(traveller, 'light')
				.map((letter) => letter.textContent)
				.join('')
		).toBe('Our collaborations');

		const range = document.createRange();
		range.selectNodeContents(heading);
		const own = range.getBoundingClientRect();
		const twin = ink(traveller, 'light');
		expect(Math.abs(twin.left - own.left)).toBeLessThan(2);
		expect(Math.abs(twin.right - own.right)).toBeLessThan(3);
		expect(Math.abs(twin.top - own.top)).toBeLessThan(3);
		// In the heading's own weight still: the bold drawing has not come in.
		expect(Math.max(...opacities(traveller, 'bold'))).toBeLessThan(0.05);
	});

	it('in flight it is a ribbon: the first letters are well ahead of the last, and it stays in its own room', async () => {
		const { container } = render(StickySectionTitleProbe);
		const heading = container.querySelector<HTMLElement>('h2')!;
		const traveller = container.querySelector<HTMLElement>('.traveller')!;
		const section = container.querySelector('.sticky-section')!;
		const pin = pinLine(container);

		await scrollBy(heading, -pin - RAIL_TRAVEL.before * 0.45);
		expect(shown(traveller)).toBe(true);
		const boxes = letters(traveller, 'light').map((letter) => letter.getBoundingClientRect());
		const first = boxes[0];
		const last = boxes.at(-1)!;
		// The first letter has turned further than the last: taller than wide
		// against still lying level.
		const turnOf = (letter: HTMLElement): number => {
			const matrix = new DOMMatrixReadOnly(getComputedStyle(letter).transform);
			return Math.atan2(matrix.b, matrix.a) * (180 / Math.PI);
		};
		const all = letters(traveller, 'light');
		expect(turnOf(all[0])).toBeLessThan(turnOf(all.at(-1)!) - 20);
		expect(first.left).toBeLessThan(last.left);

		// Its own room: never left of the section, never above the heading's
		// line by more than a letter (the room above is the previous band's),
		// never up into the header.
		const range = document.createRange();
		range.selectNodeContents(heading);
		const line = range.getBoundingClientRect();
		const drawn = ink(traveller, 'light');
		// (the bend stands at most a radius out in the margin, and a letter
		// rounding it leans out by no more than its own height)
		expect(drawn.left).toBeGreaterThanOrEqual(section.getBoundingClientRect().left - 66 - 44);
		expect(drawn.top).toBeGreaterThanOrEqual(Math.min(line.top, pin) - 48);
		expect(drawn.top).toBeGreaterThanOrEqual(0);
	});

	it('pinned: on its side, small and bold, at the left edge under the pin line, with its tiles beside it', async () => {
		const { container } = render(StickySectionTitleProbe);
		const heading = container.querySelector<HTMLElement>('h2')!;
		const traveller = container.querySelector<HTMLElement>('.traveller')!;
		const section = container.querySelector('.sticky-section')!;

		await scrollBy(section, 1200);
		const pinned = ink(traveller, 'bold');
		expect(pinned.height).toBeGreaterThan(pinned.width * 2);
		expect(pinned.left).toBeCloseTo(section.getBoundingClientRect().left, 0);
		expect(pinned.top).toBeGreaterThanOrEqual(pinLine(container) - 2);
		expect(pinned.top).toBeLessThan(200);
		expect(pinned.height).toBeLessThan(heading.getBoundingClientRect().width);
		// Only the bold drawing shows, whole.
		expect(Math.min(...opacities(traveller, 'bold'))).toBe(1);
		expect(Math.max(...opacities(traveller, 'light'))).toBe(0);
		expect(getComputedStyle(letters(traveller, 'bold')[0]).fontWeight).toBe('700');
		// No layer is kept once it has come to rest.
		expect(traveller.classList.contains('moving')).toBe(false);

		// The tiles: three, flush with the window's edge, clear of the label.
		const tiles = container.querySelector<HTMLElement>('.rail-tiles')!;
		expect(shown(tiles)).toBe(true);
		const column = tiles.getBoundingClientRect();
		expect(column.left).toBe(0);
		expect(column.right).toBeLessThanOrEqual(pinned.left - 8);
		expect(Math.abs(column.top - pinLine(container))).toBeLessThan(2);
		const each = [...tiles.querySelectorAll<HTMLElement>('.rail-tile')];
		expect(each).toHaveLength(3);
		for (const tile of each) {
			expect(getComputedStyle(tile).opacity).toBe('1');
			expect(tile.getBoundingClientRect().left).toBe(0);
		}

		// The heading itself has left the screen, and is still the section's name.
		expect(heading.getBoundingClientRect().bottom).toBeLessThan(0);
		await expect
			.element(page.getByRole('heading', { level: 2, name: 'Our collaborations' }))
			.toBeInTheDocument();
	});

	it('glides: a jump of the scroll is followed over several frames, and lands exactly', async () => {
		const { container } = render(StickySectionTitleProbe);
		const section = container.querySelector('.sticky-section')!;
		const traveller = container.querySelector<HTMLElement>('.traveller')!;
		await settled();

		window.scrollTo(0, section.getBoundingClientRect().top + window.scrollY + 1200);
		await frame();
		await frame();
		await frame();
		// Not there yet: still on its way, layers on.
		const early = drawing();
		expect(traveller.classList.contains('moving')).toBe(true);
		await settled();
		expect(drawing()).not.toBe(early);
		expect(Math.min(...opacities(traveller, 'bold'))).toBe(1);
		const matrix = new DOMMatrixReadOnly(getComputedStyle(letters(traveller, 'bold')[0]).transform);
		expect(Math.atan2(matrix.b, matrix.a) * (180 / Math.PI)).toBeCloseTo(-90, 5);
	});

	it('scrolling back undoes the travel', async () => {
		const { container } = render(StickySectionTitleProbe);
		const section = container.querySelector('.sticky-section')!;
		await scrollBy(section, 1200);
		expect(shown(container.querySelector<HTMLElement>('.traveller')!)).toBe(true);

		window.scrollTo(0, 0);
		await settled();
		expect(shown(container.querySelector<HTMLElement>('.traveller')!)).toBe(false);
		expect(shown(container.querySelector<HTMLElement>('.rail-tiles')!)).toBe(false);
		expect(getComputedStyle(container.querySelector('h2')!).opacity).toBe('1');
	});

	it('a last section’s label and tiles leave with the section’s end', async () => {
		const { container } = render(StickySectionTitleProbe);
		const section = container.querySelector('.sticky-section')!;
		await scrollBy(section, section.getBoundingClientRect().height - 20);
		const end = section.getBoundingClientRect().bottom;
		const label = ink(container.querySelector<HTMLElement>('.traveller')!, 'bold');
		expect(label.bottom).toBeLessThanOrEqual(end + 1);
		expect(
			container.querySelector('.rail-tiles')!.getBoundingClientRect().bottom
		).toBeLessThanOrEqual(end + 1);
	});

	it('hands the rail over: the old label leaves whole — never a word of both — and the next title is the one label', async () => {
		const { container } = render(StickySectionTitleProbe, { second: 'Our passion projects' });
		const [first, second] = container.querySelectorAll<HTMLElement>('.traveller');
		const nextHeading = container.querySelector<HTMLElement>('#passion-heading')!;
		const pin = pinLine(container);
		const travel = RAIL_TRAVEL.before + RAIL_TRAVEL.after;
		const words = (traveller: HTMLElement): string =>
			letters(traveller, 'bold')
				.map((letter) => letter.textContent)
				.join('');

		// Just before the next heading sets out: the first label, whole.
		await scrollBy(nextHeading, -pin - RAIL_TRAVEL.before - 40);
		expect(shown(first)).toBe(true);
		expect(words(first)).toBe('Our collaborations');
		expect(Math.min(...opacities(first, 'bold'))).toBe(1);
		expect(shown(second)).toBe(false);
		const resting = ink(first, 'bold');

		// Early in the next title's travel: the first label is leaving — its
		// own words still, thinner and further up the rail — and no letter of
		// the next one is on the rail yet.
		await scrollBy(nextHeading, -pin - RAIL_TRAVEL.before + travel * HANDOVER_GONE * 0.55);
		expect(words(first)).toBe('Our collaborations');
		expect(Math.min(...opacities(first, 'bold'))).toBeLessThan(0.9);
		expect(ink(first, 'bold').top).toBeLessThan(resting.top);
		expect(shown(second)).toBe(true);
		// …and the title coming is still clear below it.
		expect(ink(second, 'light').top).toBeGreaterThan(ink(first, 'bold').bottom);

		// Past the hand-over point: the first is away, the second still arriving or there.
		await scrollBy(nextHeading, -pin - RAIL_TRAVEL.before + travel * (HANDOVER_GONE + 0.05));
		expect(shown(first)).toBe(false);
		expect(shown(second)).toBe(true);

		// Past it: one label on the rail, the next section's, where the first stood.
		await scrollBy(nextHeading, 600);
		expect(shown(first)).toBe(false);
		expect(shown(second)).toBe(true);
		expect(words(second)).toBe('Our passion projects');
		const pinned = ink(second, 'bold');
		expect(pinned.height).toBeGreaterThan(pinned.width * 2);
		expect(pinned.left).toBeCloseTo(resting.left, 0);
		expect(pinned.top).toBeCloseTo(resting.top, 0);
		// The tiles never left: one column, the first section's.
		const columns = [...container.querySelectorAll<HTMLElement>('.rail-tiles')];
		expect(columns.map(shown)).toEqual([true, false]);

		// And back again.
		await scrollBy(nextHeading, -pin - RAIL_TRAVEL.before - 40);
		expect(words(first)).toBe('Our collaborations');
		expect(shown(first)).toBe(true);
		expect(Math.min(...opacities(first, 'bold'))).toBe(1);
		expect(shown(second)).toBe(false);
	});

	it('still: an editing host’s heading never travels', async () => {
		const { container } = render(StickySectionTitleProbe, { still: true });
		await scrollBy(container.querySelector('.sticky-section')!, 1200);
		expect(shown(container.querySelector<HTMLElement>('.traveller')!)).toBe(false);
		expect(shown(container.querySelector<HTMLElement>('.rail-tiles')!)).toBe(false);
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
