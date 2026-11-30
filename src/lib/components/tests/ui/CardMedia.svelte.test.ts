import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import CardMedia from '../../ui/CardMedia.svelte';
import '../../../styles/tokens.css';

/** The share of white in an `rgb()`/`color()` background: 1 is white. */
function lightness(element: Element): number {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = 1;
	const context = canvas.getContext('2d')!;
	context.fillStyle = '#fff';
	context.fillRect(0, 0, 1, 1);
	context.fillStyle = getComputedStyle(element).backgroundColor;
	context.fillRect(0, 0, 1, 1);
	const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
	return (r! + g! + b!) / (3 * 255);
}

/** Bytes no decoder accepts as a picture, so `<img>` fires `error` with no request made. */
const UNDECODABLE_PICTURE = 'data:image/webp;base64,bm90IGEgcGljdHVyZQ==';

describe('CardMedia', () => {
	// The review's rule: a picture still to be added shows as a grey block,
	// so it is obvious content is missing — never as nothing.
	it.each([null, undefined, ''])('stands as a grey block for a missing picture (%s)', (src) => {
		const host = document.createElement('div');
		host.style.width = '240px';
		document.body.append(host);
		const { container } = render(CardMedia, { target: host, props: { src, alt: '' } });

		expect(container.querySelector('img')).toBeNull();
		const block = container.querySelector('.placeholder')!;
		const box = block.getBoundingClientRect();
		expect(box.width).toBe(240);
		expect(box.height).toBeGreaterThan(40);
		// Plainly grey: well clear of white, and of the page's palest bands.
		expect(lightness(block)).toBeLessThan(0.88);
		expect(lightness(block)).toBeGreaterThan(0.6);
		host.remove();
	});

	it('holds a block of its own height even in a box that lends it none', () => {
		const host = document.createElement('div');
		host.style.cssText = 'display: flex; width: 240px; height: 0';
		document.body.append(host);
		const { container } = render(CardMedia, {
			target: host,
			props: { src: null, alt: '', ratio: 'auto' }
		});

		expect(container.querySelector('.placeholder')!.getBoundingClientRect().height).toBeGreaterThan(
			40
		);
		host.remove();
	});

	it('falls back to the block when the picture cannot be fetched', async () => {
		const { container } = render(CardMedia, {
			// Eager: a lazy picture out of sight is never asked for, so it never fails.
			// A picture that cannot be DECODED, carried in the address itself: the
			// browser fails it without asking anyone. A path that 404s was the dev
			// server's to answer, and with the whole suite running it took longer
			// than any timeout worth writing — the test failed one run in two.
			props: { src: UNDECODABLE_PICTURE, alt: 'A map', loading: 'eager' }
		});

		await expect.poll(() => container.querySelector('.placeholder')).not.toBeNull();
		expect(container.querySelector('img')).toBeNull();
		expect(container.querySelector('.placeholder')?.getAttribute('aria-label')).toBe('A map');
	});
});
