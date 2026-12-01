/**
 * What CrossfadeVideo owns on behalf of every scrolly video: the pair of
 * breakpoint elements, of which only the displayed one carries its encodes,
 * the managed playback (`active`), and the replay affordance that appears once
 * a clip has ended.
 *
 * The package ships no utility CSS, so by default neither breakpoint class
 * hides anything here and both elements count as displayed; the tests that are
 * about the breakpoint inject the one rule they need.
 *
 * Runs in a real browser (the `client` project), but `play`/`pause` are still
 * stubbed: the assertions are about which calls the component makes, not about
 * decoding, and headless chromium will not fetch these sources anyway.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { fireEvent } from '@testing-library/dom';
import CrossfadeVideo from './CrossfadeVideo.svelte';

const play = vi.fn(() => Promise.resolve());
const pause = vi.fn();

beforeEach(() => {
	play.mockClear();
	pause.mockClear();
	HTMLMediaElement.prototype.play = play as unknown as HTMLMediaElement['play'];
	HTMLMediaElement.prototype.pause = pause as unknown as HTMLMediaElement['pause'];
});

afterEach(() => {
	vi.restoreAllMocks();
});

/** The two `<video>` elements, in render order: desktop first, then mobile. */
function videos(container: HTMLElement): HTMLVideoElement[] {
	return [...container.querySelectorAll('video')];
}

/** The `src` of each `<source>` under a video, in order. */
function sourcesOf(video: HTMLVideoElement): (string | null)[] {
	return [...video.querySelectorAll('source')].map((s) => s.getAttribute('src'));
}

/**
 * Which element is displayed is decided on mount and rebuilds the elements;
 * this lets that settle.
 */
const settle = () => new Promise((r) => setTimeout(r, 0));

/**
 * Renders with a stylesheet that hides one of the two elements, the way a
 * host's breakpoint classes do.
 *
 * @param hidden - Which element the injected rule hides.
 * @param props - Extra component props.
 * @returns The render container and the undo for the injected rule.
 */
async function renderWithHidden(hidden: 'desktop' | 'mobile', props: Record<string, unknown> = {}) {
	const style = document.createElement('style');
	style.textContent = '.test-hidden { display: none; }';
	document.head.append(style);
	const { container } = render(CrossfadeVideo, {
		props: {
			srcBase: '/clips/tillage',
			desktopClass: hidden === 'desktop' ? 'test-hidden' : 'test-shown',
			mobileClass: hidden === 'mobile' ? 'test-hidden' : 'test-shown',
			...props
		}
	});
	await settle();
	return { container, cleanup: () => style.remove() };
}

describe('CrossfadeVideo sources', () => {
	it('renders a desktop and a mobile element, webm then safe mp4, from srcBase', async () => {
		const { container } = render(CrossfadeVideo, { props: { srcBase: '/clips/tillage' } });
		await settle();
		const [desktop, mobile] = videos(container);

		expect(videos(container)).toHaveLength(2);
		expect(sourcesOf(desktop)).toEqual([
			'/clips/tillage/desktop.webm',
			'/clips/tillage/desktop-safe.mp4'
		]);
		expect(sourcesOf(mobile)).toEqual([
			'/clips/tillage/mobile.webm',
			'/clips/tillage/mobile-safe.mp4'
		]);
		// webm first, then the mp4 fallback
		expect([...desktop.querySelectorAll('source')].map((s) => s.getAttribute('type'))).toEqual([
			'video/webm',
			'video/mp4'
		]);
	});

	it('carries the breakpoint on each element and shares the class prop', () => {
		const { container } = render(CrossfadeVideo, {
			props: { srcBase: '/clips/tillage', class: 'h-auto w-full object-cover' }
		});
		const [desktop, mobile] = videos(container);

		expect(desktop.className).toContain('h-auto w-full object-cover');
		expect(desktop.className).toContain('hidden lg:block');
		expect(mobile.className).toContain('block lg:hidden');
	});

	it('takes explicit per-breakpoint sources over srcBase, main mp4 last when given', async () => {
		const track = { webm: '/a.webm', mp4Safe: '/a-safe.mp4', mp4: '/a.mp4' };
		const { container } = render(CrossfadeVideo, {
			props: { srcBase: '/ignored', sources: { desktop: track, mobile: track } }
		});
		await settle();

		for (const video of videos(container)) {
			expect(sourcesOf(video)).toEqual(['/a.webm', '/a-safe.mp4', '/a.mp4']);
		}
	});
});

describe('CrossfadeVideo breakpoint', () => {
	it('sources only the element the host CSS displays', async () => {
		const { container, cleanup } = await renderWithHidden('desktop');
		try {
			const [desktop, mobile] = videos(container);
			expect(videos(container)).toHaveLength(2);
			expect(sourcesOf(desktop)).toEqual([]);
			expect(sourcesOf(mobile)).toEqual([
				'/clips/tillage/mobile.webm',
				'/clips/tillage/mobile-safe.mp4'
			]);
		} finally {
			cleanup();
		}
	});

	it('plays only the displayed element', async () => {
		const { container, cleanup } = await renderWithHidden('mobile', { active: true });
		try {
			expect(play).toHaveBeenCalledTimes(1);
			expect(play.mock.contexts[0]).toBe(videos(container)[0]);
		} finally {
			cleanup();
		}
	});

	it('gives the poster to the displayed element only', async () => {
		const { container, cleanup } = await renderWithHidden('mobile', { poster: '/poster.webp' });
		try {
			const [desktop, mobile] = videos(container);
			expect(desktop.getAttribute('poster')).toBe('/poster.webp');
			expect(mobile.hasAttribute('poster')).toBe(false);
		} finally {
			cleanup();
		}
	});

	it('moves the sources when a resize crosses the breakpoint', async () => {
		// One rule stands in for the host's media query; rewriting it is the
		// viewport crossing the breakpoint.
		const style = document.createElement('style');
		style.textContent = '.bp-desktop { display: none; }';
		document.head.append(style);
		try {
			const { container } = render(CrossfadeVideo, {
				props: { srcBase: '/clips/tillage', desktopClass: 'bp-desktop', mobileClass: 'bp-mobile' }
			});
			await settle();
			expect(sourcesOf(videos(container)[0])).toEqual([]);
			expect(sourcesOf(videos(container)[1])).toHaveLength(2);

			style.textContent = '.bp-mobile { display: none; }';
			window.dispatchEvent(new Event('resize'));
			await settle();

			const [desktop, mobile] = videos(container);
			expect(sourcesOf(desktop)).toEqual([
				'/clips/tillage/desktop.webm',
				'/clips/tillage/desktop-safe.mp4'
			]);
			expect(sourcesOf(mobile)).toEqual([]);
		} finally {
			style.remove();
		}
	});
});

describe('CrossfadeVideo on Apple WebKit', () => {
	const SAFARI_MAC =
		'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15';

	/** Makes the test browser report a user agent, and hands back the undo. */
	function reportAs(ua: string): () => void {
		const original = Object.getOwnPropertyDescriptor(Navigator.prototype, 'userAgent');
		Object.defineProperty(navigator, 'userAgent', { get: () => ua, configurable: true });
		return () => {
			delete (navigator as { userAgent?: string }).userAgent;
			if (original) Object.defineProperty(Navigator.prototype, 'userAgent', original);
		};
	}

	it('leaves the webm out when the browser reports as Safari', async () => {
		const restore = reportAs(SAFARI_MAC);
		try {
			const { container } = render(CrossfadeVideo, { props: { srcBase: '/clips/tillage' } });
			await settle();

			const [desktop, mobile] = videos(container);
			expect(videos(container)).toHaveLength(2);
			expect(sourcesOf(desktop)).toEqual(['/clips/tillage/desktop-safe.mp4']);
			expect(sourcesOf(mobile)).toEqual(['/clips/tillage/mobile-safe.mp4']);
			expect(container.querySelector('source[type="video/webm"]')).toBeNull();
		} finally {
			restore();
		}
	});

	it('keeps the webm first everywhere else (the test browser is Chromium)', async () => {
		const { container } = render(CrossfadeVideo, { props: { srcBase: '/clips/tillage' } });
		await settle();

		for (const video of videos(container)) {
			expect(video.querySelector('source')?.getAttribute('type')).toBe('video/webm');
		}
	});
});

describe('CrossfadeVideo playback', () => {
	it('plays every displayed element when it is the active one', async () => {
		render(CrossfadeVideo, { props: { srcBase: '/clips/tillage', active: true } });
		await settle();
		expect(play).toHaveBeenCalledTimes(2);
	});

	it('does not autoplay when it is not the active one', async () => {
		const { container } = render(CrossfadeVideo, {
			props: { srcBase: '/clips/tillage', active: false }
		});
		await settle();
		expect(play).not.toHaveBeenCalled();
		expect(pause).toHaveBeenCalledTimes(2);
		for (const video of videos(container)) expect(video.hasAttribute('autoplay')).toBe(false);
	});

	it('leaves playback to the browser in autoplay mode', async () => {
		const { container } = render(CrossfadeVideo, {
			props: { srcBase: '/clips/tillage', autoplay: true, loop: true, active: false }
		});
		await settle();
		expect(play).not.toHaveBeenCalled();
		expect(pause).not.toHaveBeenCalled();
		for (const video of videos(container)) {
			expect(video.hasAttribute('autoplay')).toBe(true);
			expect(video.hasAttribute('loop')).toBe(true);
		}
	});
});

describe('CrossfadeVideo replay affordance', () => {
	it('appears once the clip ends, and replays both elements when clicked', async () => {
		const onended = vi.fn();
		const { container } = render(CrossfadeVideo, {
			props: { srcBase: '/clips/tillage', active: true, onended }
		});
		await settle();
		expect(container.querySelector('button')).toBeNull();

		await fireEvent(videos(container)[0], new Event('ended'));

		const button = container.querySelector('button');
		expect(button).not.toBeNull();
		expect(button?.getAttribute('aria-label')).toBe('Replay video');
		expect(onended).toHaveBeenCalledTimes(1);

		play.mockClear();
		await fireEvent.click(button!);
		expect(play).toHaveBeenCalledTimes(2);
		expect(container.querySelector('button')).toBeNull();
	});

	it('fires onended once, whichever element reports it first', async () => {
		const onended = vi.fn();
		const { container } = render(CrossfadeVideo, {
			props: { srcBase: '/clips/tillage', active: true, onended }
		});
		await settle();

		await fireEvent(videos(container)[0], new Event('ended'));
		await fireEvent(videos(container)[1], new Event('ended'));

		expect(onended).toHaveBeenCalledTimes(1);
	});

	it('stays silent at the end when replay is turned off', async () => {
		const { container } = render(CrossfadeVideo, {
			props: { srcBase: '/clips/tillage', active: true, replayable: false }
		});
		await settle();

		await fireEvent(videos(container)[0], new Event('ended'));

		expect(container.querySelector('button')).toBeNull();
	});
});
