<!--
	@component CrossfadeVideo

	One responsive video: a desktop element and a mobile element, each with the
	same `<source>`s (webm → "safe" mp4, and a main mp4 when one is given), plus
	the play / ended / replay state that every scrolly video on the site used to
	re-implement.

	Only one of the two elements is ever displayed (`desktopClass` /
	`mobileClass` carry the breakpoint), and only the displayed one is given
	its `<source>`s, its poster and its `play()` calls. A `<video>` hidden with
	`display: none` still downloads, so sourcing both made every device fetch
	both encodes. Which one is displayed is read from the computed style once
	the component is on the page and again on resize — the breakpoint stays in
	the host's CSS, the component never learns the media query. Where neither
	class hides anything (no stylesheet), both elements are displayed and both
	are sourced.

	Playback comes in two flavours:
	- **managed** (default): the component plays from the first frame whenever
	  `active` turns true and pauses when it turns false.
	- **native** (`autoplay`): playback is the browser's, and `active` only
	  matters for whatever classes the caller crossfades with.

	Swapping the `<source>` children of a live `<video>` has no effect, so the
	elements are keyed on their sources and recreated when those change.

	On Apple's WebKit (Safari on a Mac, every browser on iOS) the webm is left
	out: those engines claim they can play `video/webm` and so pick the VP9
	source first, ignore its alpha channel (the transparent area paints opaque
	white — or, on older WebKit, the clip never plays), and never fall back to
	the mp4s behind it. There is no feature test for transparent VP9, so the
	engine is read from the user agent once the component is on the page
	(`isAppleWebKit`).

	Both decisions need the browser, so the server renders the two elements
	with no `<source>` at all and the client builds the sourced ones on mount.

	@prop {string} [srcBase] - Folder the standard file names expand from:
		`<srcBase>/desktop.webm`, `/desktop-safe.mp4` and the matching
		`mobile.*`. Ignored when `sources` is given.
	@prop {CrossfadeVideoSources} [sources] - Explicit per-breakpoint sources,
		for folders that don't follow the `desktop.*` / `mobile.*` naming.
	@prop {boolean} [active=true] - Whether this video is the one on screen.
		Drives managed playback.
	@prop {boolean} [autoplay=false] - Hand playback to the browser (`autoplay`
		on both elements) instead of managing it.
	@prop {boolean} [loop=false] - Loop both elements.
	@prop {string} [poster] - Poster frame for both elements.
	@prop {string} [class] - Classes shared by both `<video>` elements.
	@prop {string} [desktopClass='hidden lg:block'] - Extra classes on the
		desktop element, carrying its breakpoint.
	@prop {string} [mobileClass='block lg:hidden'] - Extra classes on the
		mobile element, carrying its breakpoint.
	@prop {boolean} [replayable=true] - Whether reaching the end offers a replay.
	@prop {string} [replayClass] - Extra classes on the replay button, which is
		already `absolute inset-0` over the caller's positioned wrapper.
	@prop {string} [replayLabel='Replay video'] - Replay button aria-label.
	@prop {Snippet} [overlay] - Replay button content. Defaults to the shared
		reload badge.
	@prop {() => void} [onended] - Called once when the video reaches its end.
-->
<script lang="ts" module>
	/** The encodes one breakpoint offers, in `<source>` order. */
	export type CrossfadeVideoTrack = {
		/** VP9/webm, preferred where it decodes. */
		webm: string;
		/** Conservatively encoded mp4 (yuv420p), the one every mp4 player takes. */
		mp4Safe: string;
		/**
		 * Main h.264 mp4, offered last. Optional: a browser only reaches it when
		 * the safe mp4 fails to load, so most folders need not ship one.
		 */
		mp4?: string;
	};

	/** Both breakpoints' encodes. */
	export type CrossfadeVideoSources = {
		desktop: CrossfadeVideoTrack;
		mobile: CrossfadeVideoTrack;
	};

	/** What `bind:this` on a `<CrossfadeVideo>` exposes. */
	export type CrossfadeVideoHandle = { replay: () => void };
</script>

<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { isAppleWebKit } from '../../utils/webkit.js';

	let {
		srcBase = '',
		sources,
		active = true,
		autoplay = false,
		loop = false,
		poster,
		class: className = '',
		desktopClass = 'hidden lg:block',
		mobileClass = 'block lg:hidden',
		replayable = true,
		replayClass = '',
		replayLabel = 'Replay video',
		overlay,
		onended
	}: {
		srcBase?: string;
		sources?: CrossfadeVideoSources;
		active?: boolean;
		autoplay?: boolean;
		loop?: boolean;
		poster?: string;
		class?: string;
		desktopClass?: string;
		mobileClass?: string;
		replayable?: boolean;
		replayClass?: string;
		replayLabel?: string;
		overlay?: Snippet;
		onended?: () => void;
	} = $props();

	const resolved: CrossfadeVideoSources = $derived(
		sources ?? {
			desktop: {
				webm: `${srcBase}/desktop.webm`,
				mp4Safe: `${srcBase}/desktop-safe.mp4`
			},
			mobile: {
				webm: `${srcBase}/mobile.webm`,
				mp4Safe: `${srcBase}/mobile-safe.mp4`
			}
		}
	);

	/**
	 * Whether to leave the webm `<source>` out — true on Apple's WebKit, which
	 * drops transparent VP9's alpha (or does not play it) and never falls back
	 * once it has picked it.
	 * Decided on mount: the server cannot know the browser.
	 */
	let skipWebm = $state(false);

	let desktopEl = $state<HTMLVideoElement | null>(null);
	let mobileEl = $state<HTMLVideoElement | null>(null);
	let ended = $state(false);

	/**
	 * Which of the two elements the host's CSS displays. Neither until the
	 * component is on the page, so nothing is sourced — and nothing downloads —
	 * before the breakpoint is known.
	 */
	let shown = $state({ desktop: false, mobile: false });

	/**
	 * Whether an element is displayed by its own classes.
	 *
	 * @param el - The `<video>` element, or `null` before it is bound.
	 * @returns `true` unless the element computes to `display: none`.
	 */
	function isDisplayed(el: HTMLVideoElement | null): boolean {
		return el !== null && getComputedStyle(el).display !== 'none';
	}

	/** Re-reads which element is displayed; a no-op when nothing changed. */
	function measureShown() {
		const next = { desktop: isDisplayed(desktopEl), mobile: isDisplayed(mobileEl) };
		if (next.desktop !== shown.desktop || next.mobile !== shown.mobile) shown = next;
	}

	onMount(() => {
		skipWebm = isAppleWebKit();
		measureShown();
		// A resize (or a rotation) can cross the host's breakpoint.
		window.addEventListener('resize', measureShown);
		return () => window.removeEventListener('resize', measureShown);
	});

	/**
	 * Recreating the elements is the only way a `<source>` change takes effect,
	 * so the key carries everything that decides the `<source>` children.
	 */
	const srcKey = $derived(
		`${skipWebm}|${shown.desktop}|${shown.mobile}|${resolved.desktop.webm}|${resolved.mobile.webm}`
	);

	/** The displayed element(s) — the only ones played and paused. */
	const elements = $derived([shown.desktop ? desktopEl : null, shown.mobile ? mobileEl : null]);

	/** Rewinds and plays the displayed element. Autoplay rejections are expected. */
	function playFromStart() {
		ended = false;
		for (const el of elements) {
			if (!el) continue;
			el.currentTime = 0;
			// `play()` returns undefined in non-browser DOMs; normalize before catching
			void Promise.resolve(el.play()).catch(() => {
				// Autoplay may be blocked by the browser — silently fail
			});
		}
	}

	/**
	 * Restarts playback from the first frame.
	 *
	 * Exposed on the component instance so a host that plays on its own trigger
	 * (a section scrolling back into view, say) can ask for a replay.
	 */
	export function replay() {
		playFromStart();
	}

	/** Leaves the video on its last frame and offers the replay affordance. */
	function handleEnded() {
		if (ended) return; // already handled by the other element
		ended = true;
		onended?.();
	}

	$effect(() => {
		if (autoplay) return; // native playback: the browser owns it
		if (active) playFromStart();
		else for (const el of elements) el?.pause();
	});
</script>

<!-- One breakpoint's `<source>` children, in the order the browser tries them. -->
{#snippet trackSources(track: CrossfadeVideoTrack)}
	{#if !skipWebm}
		<source src={track.webm} type="video/webm" />
	{/if}
	<source src={track.mp4Safe} type="video/mp4" />
	{#if track.mp4}
		<source src={track.mp4} type="video/mp4" />
	{/if}
{/snippet}

{#key srcKey}
	<!-- Desktop -->
	<video
		bind:this={desktopEl}
		muted
		playsinline
		{autoplay}
		{loop}
		poster={shown.desktop ? poster : undefined}
		onended={handleEnded}
		class="{className} {desktopClass}"
	>
		{#if shown.desktop}
			{@render trackSources(resolved.desktop)}
		{/if}
	</video>

	<!-- Mobile -->
	<video
		bind:this={mobileEl}
		muted
		playsinline
		{autoplay}
		{loop}
		poster={shown.mobile ? poster : undefined}
		onended={handleEnded}
		class="{className} {mobileClass}"
	>
		{#if shown.mobile}
			{@render trackSources(resolved.mobile)}
		{/if}
	</video>

	{#if ended && replayable}
		<button onclick={replay} class="vit-video__replay {replayClass}" aria-label={replayLabel}>
			{#if overlay}
				{@render overlay()}
			{:else}
				<!-- The default badge draws its own icon rather than fetching one:
				     a package cannot assume a host ships `/common/reload.svg`. Pass
				     the `overlay` snippet to replace it entirely. -->
				<span class="vit-video__replay-badge">
					<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false">
						<path d="M12 5V2L8 6l4 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7Z" fill="currentColor" />
					</svg>
				</span>
			{/if}
		</button>
	{/if}
{/key}

<style>
	/*
	 * The replay affordance covers the finished video. Presentation is plain CSS
	 * so the component needs no framework; pass `replayClass` or the `overlay`
	 * snippet to restyle it.
	 */
	.vit-video__replay {
		position: absolute;
		inset: 0;
		z-index: 10;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0;
		border: 0;
		background: none;
		cursor: pointer;
		pointer-events: auto;
	}

	.vit-video__replay-badge {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: var(--video-badge-padding, 1rem);
		border-radius: 9999px;
		color: var(--video-badge-color, #111827);
		background: var(--video-badge-bg, rgb(255 255 255 / 0.5));
		backdrop-filter: blur(4px);
		-webkit-backdrop-filter: blur(4px);
	}
</style>
