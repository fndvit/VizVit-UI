<script lang="ts">
	import type { Snippet } from 'svelte';
	import { getUiConfig } from '../../config/context.js';
	import type { TimelineAreaData } from '../../content/types.js';
	import { getEditAdapter } from '../../edit/context.js';
	import { areaMarker } from '../../utils/milestones.js';
	import { type Motion, slidePositions } from './slide-scroll.js';
	import { SLIDE_MS, createSwipeDriver } from './swipe-driver.js';
	import { areaRows } from './rail-flow.js';
	import { watchScroll } from '../../utils/scroll-progress.js';
	import ShapeMarker from '../ui/ShapeMarker.svelte';
	import TileMosaic from '../ui/TileMosaic.svelte';
	import TimelineArea, { type TimelineAreaEditMap } from './TimelineArea.svelte';
	import AddSlot from '../../edit/chrome/AddSlot.svelte';
	import { collectionEditing } from '../../edit/collection.svelte.js';
	import type { CollectionRef } from '../../edit/types.js';

	/**
	 * The home timeline: ONE rail down the left of the content, and every
	 * area a node on it — the area's tile of the mosaic, ticked to its name.
	 *
	 * ONE document for every reader, read two ways.
	 *
	 * PLAIN (what the server renders; a narrow screen, reduced motion, no
	 * JavaScript, a CMS editing): the areas are sections one under another,
	 * all open, each wearing its own node in the rail's gutter. Nothing is
	 * pinned and nothing is hidden, so every edit frame is in reach.
	 *
	 * THE STAGE (a wide screen, JavaScript, motion allowed): a frame pinned
	 * under the header for as long as its track scrolls (under half a screen per area)
	 * past, and in it exactly one area OPEN — its name large, its text, its
	 * link, its collage — while the others are closed to a line each on the
	 * rail, in the areas' order: the ones before it stacked from the top,
	 * the ones after it stacked up from the foot (`areaRows`). A step of the
	 * scroll opens the next: the open area's content folds away, the next
	 * one's unfolds, and every name travels to its new row and changes size
	 * — all of it on ONE clock and one curve, nothing that overshoots or
	 * comes back. The frame is the screen, so it is the same height at every
	 * step. A closed name is a link to its area: it opens it.
	 *
	 * What STEPS the stage is the host's choice (`motion`): the page's own
	 * scroll — the track simply scrolls past and the area the scroll has
	 * reached is the open one — or the swipe, where a turn of the wheel is
	 * one step (`swipe-driver.ts`). The stage is the same either way.
	 *
	 * On the stage the rail's own label IS the open area's visible name —
	 * that is what lets one element grow from the closed line into the
	 * heading — and the section's `<h3>` keeps its place and its role
	 * without ink. Every area's content stays in the document in order;
	 * focus landing in a closed area opens it.
	 *
	 * The clusters of tiles at the right are the screen's décor and ride
	 * with it. Where an area's link goes is the host's fact — the package
	 * has no router — so `areaHref` answers it per area.
	 */
	interface Props {
		areas: TimelineAreaData[];
		/** Where an area leads — the host passes `areaDestination` with its own «see all» path; null for no link. */
		areaHref: (area: TimelineAreaData) => string | null;
		/** Edit descriptors for one area's fields; see TimelineArea. */
		editFor?: (area: TimelineAreaData) => TimelineAreaEditMap | undefined;
		/** Names the areas' collection; with the adapter's ops, turns on add and remove. */
		collection?: CollectionRef;
		/** The closing «To our full timeline →» link, rendered bottom-right. */
		seeAll?: Snippet;
		/**
		 * What steps the stage — and takes the reader from the splash into
		 * the first area, and from the last on to what follows. `swipe` (the
		 * default): one area per turn of the wheel, with resistance. `scroll`:
		 * the page's own scroll, the area it has reached being the open one.
		 * Either way the stage is for a wide screen with JavaScript and motion
		 * allowed; everywhere else the areas are plain content.
		 */
		motion?: Motion;
		/**
		 * How the reader ENTERS the run, from the splash into the first area:
		 * a swipe (the splash is the run's first slide) or the page's own
		 * scroll (the run begins at the first area). Only on the stage.
		 */
		entry?: Motion;
		/**
		 * How the reader LEAVES it, from the last area to what follows the
		 * timeline: a swipe (the end of the track is the run's last slide) or
		 * the page's own scroll. Only on the stage.
		 */
		exit?: Motion;
	}

	let {
		areas,
		areaHref,
		editFor,
		collection,
		seeAll,
		motion = 'swipe',
		entry = 'swipe',
		exit = 'swipe'
	}: Props = $props();

	const config = getUiConfig();
	const adapter = getEditAdapter();
	// The structural half (the add slot, per-area removal); the list owns
	// identity and order — see collectionEditing.
	const list = collectionEditing<TimelineAreaData, TimelineAreaEditMap>(() => ({
		collection,
		editFor
	}));
	// By the row's id, not the category: a section need not have one, and two never share an id.
	const sectionId = (area: TimelineAreaData): string => `area-${area.id}`;

	let root = $state<HTMLElement | null>(null);
	/** Index of the open area; the first until the scroll says otherwise. */
	let active = $state(0);
	/** The stage is on: see the component's note. Off on the server and until the effect below says so. */
	let stage = $state(false);
	/** A swipe is driving the scroll: the scroll pass leaves `active` to it. */
	let moving = false;
	/** On the stage, a rail name drives to its area (set by the swipe effect); off it, the anchor jumps. */
	let jumpTo: ((index: number) => void) | null = null;

	const rows = $derived(areaRows(areas.length, active));

	$effect(() => {
		if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
		// Strictly wider than the CSS's `max-width: 900px`: at exactly 900 both
		// matched, the stage on while the layout had stacked.
		const wide = window.matchMedia('(min-width: 901px)');
		const still = window.matchMedia('(prefers-reduced-motion: reduce)');
		const update = () => {
			stage = wide.matches && !still.matches && !(adapter?.isEditing ?? false);
		};
		update();
		wide.addEventListener('change', update);
		still.addEventListener('change', update);
		return () => {
			wide.removeEventListener('change', update);
			still.removeEventListener('change', update);
		};
	});

	/**
	 * The fixed nav's height — what the stage sits under. Read from the
	 * frame's own sticky `top`, which is the `--vit-splash-offset` token
	 * resolved, so the package assumes nothing about the host's header.
	 */
	let frame = $state<HTMLElement | null>(null);
	const navOffset = (): number => (frame ? parseFloat(getComputedStyle(frame).top) || 0 : 0);
	/** The screen the stage fills: the viewport under the nav. */
	const screenHeight = (): number => window.innerHeight - navOffset();

	/**
	 * How much scroll one area costs when the page's own scroll steps the
	 * stage, as a share of the screen. Under half a screen: a turn of the
	 * wheel or a short swipe opens the next area — a whole screen each made
	 * a reader scroll through three screens of nothing moving. The swipe
	 * motion keeps a full screen per area: its driver snaps to screens.
	 */
	const SCROLL_STEP = 0.45;
	const stepShare = $derived(motion === 'swipe' ? 1 : SCROLL_STEP);
	/** The scroll between one area and the next. */
	const stepLength = (): number => screenHeight() * stepShare;

	/** On the stage: how many steps of the track have scrolled past, to the nearest. */
	function activeOnStage(region: HTMLElement, count: number): number {
		const top = region.getBoundingClientRect().top - navOffset();
		const steps = Math.round(-top / stepLength());
		return Math.min(count - 1, Math.max(0, steps));
	}

	/**
	 * THE STEPS: the stage's state machine lives in `swipe-driver.ts` behind
	 * a port; this effect fills the port from `window` and hands it the
	 * events. The slide positions are measured on every ask, so a resize
	 * moves them. The driver's pull (the give before a step commits) is the
	 * scroll's alone here: nothing on the stage leans with it, so nothing
	 * has to come back when a pull is let go.
	 */
	$effect(() => {
		if (!stage || !root || typeof window === 'undefined') return;
		const region = root;
		if (motion !== 'swipe') {
			// The page's own scroll steps the stage: a name scrolls the track to
			// its area's screen, and the scroll pass below opens it on the way.
			jumpTo = (index) =>
				window.scrollTo({
					top:
						region.getBoundingClientRect().top +
						window.scrollY -
						navOffset() +
						index * stepLength(),
					behavior: 'smooth'
				});
			return () => {
				jumpTo = null;
			};
		}
		const driver = createSwipeDriver(
			{
				scrollY: () => window.scrollY,
				scrollTo: (y) => window.scrollTo(0, y),
				positions: () =>
					slidePositions(
						region.getBoundingClientRect().top + window.scrollY,
						areas.length,
						screenHeight(),
						navOffset(),
						{ entry, exit }
					),
				now: () => performance.now(),
				frame: (step) => requestAnimationFrame(step),
				cancelFrame: (id) => cancelAnimationFrame(id),
				later: (run, ms) => window.setTimeout(run, ms),
				cancelLater: (id) => window.clearTimeout(id),
				pull: () => {},
				show: (area) => {
					active = area;
				},
				moving: (on) => {
					moving = on;
				}
			},
			{ count: areas.length, entry }
		);
		jumpTo = (index) => driver.jumpTo(index);

		const onWheel = (event: WheelEvent) => {
			if (driver.wheel(event.deltaY, event.ctrlKey)) event.preventDefault();
		};
		const onKey = (event: KeyboardEvent) => {
			const target = event.target as HTMLElement | null;
			if (target && /^(input|textarea|select)$/i.test(target.tagName)) return;
			if (driver.key(event.key)) event.preventDefault();
		};
		const onTouchStart = (event: TouchEvent) => {
			const y = event.touches[0]?.clientY;
			if (y !== undefined) driver.touchStart(y);
		};
		const onTouchEnd = (event: TouchEvent) => {
			const y = event.changedTouches[0]?.clientY;
			if (y !== undefined) driver.touchEnd(y);
		};
		window.addEventListener('wheel', onWheel, { passive: false });
		window.addEventListener('keydown', onKey);
		window.addEventListener('touchstart', onTouchStart, { passive: true });
		window.addEventListener('touchend', onTouchEnd, { passive: true });
		return () => {
			window.removeEventListener('wheel', onWheel);
			window.removeEventListener('keydown', onKey);
			window.removeEventListener('touchstart', onTouchStart);
			window.removeEventListener('touchend', onTouchEnd);
			driver.stop();
			jumpTo = null;
		};
	});

	$effect(() => {
		if (!root || !stage || typeof window === 'undefined') return;
		const region = root;
		const count = areas.length;
		return watchScroll(() => {
			if (!moving) active = activeOnStage(region, count);
		});
	});

	/** Focus landing in a closed area (a Tab into its link) opens it: nothing is focused unseen. */
	function openFocused(event: FocusEvent): void {
		if (!jumpTo) return;
		const section = (event.target as Element | null)?.closest?.('section.area');
		const index = areas.findIndex((area) => sectionId(area) === section?.id);
		if (index >= 0 && index !== active) jumpTo(index);
	}
</script>

<div
	class="areas"
	class:stage
	role="region"
	aria-label={config.messages.timeline_areasLabel()}
	style={`--n: ${areas.length}; --area-step: ${stepShare}; --vit-slide-ms: ${SLIDE_MS}ms`}
	bind:this={root}
>
	<div class="frame" bind:this={frame}>
		<!-- The decor rides with the screen: two clusters at the right edge,
		     behind whatever is open — the design's: two tiles over three at
		     the top, a pair lower down. -->
		<div class="decor" aria-hidden="true">
			<div class="screen">
				<div class="corner top">
					<div class="tiles two"><TileMosaic cols={2} rows={1} seed={31} density={1} /></div>
					<div class="tiles three"><TileMosaic cols={3} rows={1} seed={47} density={1} /></div>
				</div>
				<div class="corner bottom">
					<div class="tiles two"><TileMosaic cols={2} rows={1} seed={12} density={1} /></div>
				</div>
			</div>
		</div>
		<!-- The rail: the line, and — on the stage — every area's node and
		     name at its row. Off the stage the areas wear their own nodes and
		     this list is not drawn. -->
		<div class="rail-column">
			<ol class="rail">
				{#each areas as area, index (area.id)}
					{@const at = rows[index]}
					<li
						class:current={at?.place === 'current'}
						class:passed={at?.place === 'passed'}
						class:upcoming={at?.place === 'upcoming'}
						style={`--row: ${at?.row ?? 0}`}
					>
						<a
							href={`#${sectionId(area)}`}
							aria-current={index === active ? 'true' : undefined}
							onclick={(event) => {
								if (!jumpTo) return;
								event.preventDefault();
								jumpTo(index);
							}}
						>
							<span class="node" aria-hidden="true"><ShapeMarker marker={areaMarker(area)} /></span>
							<span class="label">{area.title}</span>
						</a>
					</li>
				{/each}
			</ol>
		</div>
		<div class="sections" onfocusin={openFocused}>
			{#each areas as area, index (area.id)}
				<TimelineArea
					{area}
					href={areaHref(area)}
					id={sectionId(area)}
					state={rows[index]?.place ?? 'current'}
					node={stage ? undefined : areaMarker(area)}
					row={index}
					edit={list.mapFor(area)}
				/>
			{/each}
			<!-- A new section: the host's form for a new row (the op is there
			     too, for a host without one). The slot decides whether it is
			     live; the stage is off while editing, so it sits in the flow. -->
			{#if collection && adapter?.isEditing}
				<div class="add-slot">
					<AddSlot op={list.add} record={{ entity: collection.entity }} />
				</div>
			{/if}
			{#if seeAll}
				<p class="see-all">{@render seeAll()}</p>
			{/if}
		</div>
	</div>
</div>

<style>
	.areas {
		/* The side of a decor cluster; the full-timeline link keeps clear of it. */
		/* One décor tile's side: the design's 103 of 1440, smaller with the
		   window so a cluster never reaches the pictures. */
		--vit-corner-tile: clamp(4rem, 7.15vw, 6.4375rem);
		--vit-corner: calc(2 * var(--vit-corner-tile));
		/* The rail: a node's side, and the gutter from the line's column to
		   where every name and heading starts. `TimelineArea` spells the same
		   two for its own node. */
		--vit-area-node: 2.4375rem;
		--vit-area-gutter: 6.6875rem;
		/* The line's weight. Every node stands BESIDE the line, its edge on
		   the line's — the design never sets a shape over it. */
		--vit-area-line: 2px;
		/* On the stage: the first row, the room between two closed rows, and
		   the foot the rows to come stand up from. */
		--vit-area-top: 3.75rem;
		--vit-area-step: clamp(3.5rem, 10.75vh, 6rem);
		--vit-area-foot: clamp(5.5rem, 17.5vh, 9.75rem);
		/* The rail row an area's heading stands on; each area sets its own (its index). */
		--vit-area-row: 0;
		/* The open name's size, and the closed one's. */
		--vit-area-open: var(--vit-type-h1);
		--vit-area-closed: var(--vit-type-lead);
		/* How far below its open place an area still to come waits: from its
		   row at the foot up to its row under the ones before it. The same
		   for every one of them — its two ranks always add up to the last. */
		--vit-area-drop: calc(
			var(--device-h) - var(--vit-splash-offset) - var(--vit-area-foot) - var(--vit-area-top) -
				(var(--n) - 1) * var(--vit-area-step)
		);
		/* One curve for everything that moves: it eases in and out and never
		   passes its end. */
		--vit-area-ease: cubic-bezier(0.65, 0, 0.35, 1);

		position: relative;
	}

	.frame {
		position: relative;
		display: grid;
		grid-template-columns: var(--vit-area-gutter) 1fr;
		/* In the site's own column: the rail stands a little inside its left
		   edge, the décor reaches the window's right. */
		padding-inline: max(var(--space-4), calc((100% - var(--content-max)) / 2 + 8.8125rem)) 0;
	}

	/* The rail's column: the line, from the splash above to the foot. */
	.rail-column {
		position: relative;
		z-index: 2;
	}

	.rail-column::before {
		content: '';
		position: absolute;
		/* From the frame's top — the splash's foot, or the nav's while the
		   frame is pinned — to its foot, as the design runs it. */
		top: 0;
		bottom: 0;
		left: 0;
		width: var(--vit-area-line);
		background: var(--color-navy);
	}

	/* Off the stage the areas wear their own nodes. */
	.rail {
		display: none;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.sections {
		position: relative;
		z-index: 1;
		min-width: 0;
	}

	/* Beside the lower cluster, not under it. */
	.add-slot {
		margin: 0 0 var(--space-4);
	}

	.see-all {
		margin: 0 0 var(--space-5);
		padding-inline-end: calc(var(--vit-corner) + var(--space-4));
		text-align: right;
		font-size: var(--vit-type-caption);
		font-weight: var(--vit-weight-thin);
	}

	/* The two clusters hang from a sticky screen inside a layer the size of
	   the whole frame, so they hold their place while the page moves past
	   beneath, and the frame's end pushes the screen up: the clusters never
	   reach the section below. */
	.decor {
		position: absolute;
		inset: 0;
		z-index: 0;
		pointer-events: none;
	}

	.screen {
		position: sticky;
		top: 0;
		height: var(--device-h);
		height: 100dvh;
	}

	.corner {
		position: absolute;
		right: 0;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
	}

	.tiles {
		height: var(--vit-corner-tile);
	}

	.tiles.two {
		width: calc(2 * var(--vit-corner-tile));
	}

	.tiles.three {
		width: calc(3 * var(--vit-corner-tile));
	}

	.corner.top {
		top: 4.4375rem;
	}

	.corner.bottom {
		top: calc(var(--device-h) - var(--vit-splash-offset) - 14rem);
		top: calc(100dvh - var(--vit-splash-offset) - 14rem);
	}

	/* THE STAGE: the region is the track — the screen the frame fills, plus
	   one step (`--area-step`, a share of the screen) for every area after
	   the first; the frame is pinned to the screen for the track's length.
	   `dvh` is the screen's REAL height where `100vh` can run past the
	   bottom edge; the token stays as the fallback. */
	.stage {
		/* The widest the open area's collage may be and still stand clear of
		   the names waiting below: the screen less the rows around it (the
		   open one's, the closed ones between, the foot) and the text above
		   the pictures, at the collage's own proportion (836 × 416). */
		--vit-area-collage-fit: calc(
			(
					100dvh - var(--vit-splash-offset) - var(--vit-area-top) - (var(--n) - 2) *
						var(--vit-area-step) - var(--vit-area-foot) - 9.5rem
				) *
				836 / 416
		);
		--track-screens: calc(1 + (var(--n) - 1) * var(--area-step, 1));
		height: calc(var(--track-screens) * (var(--device-h) - var(--vit-splash-offset)));
		height: calc(var(--track-screens) * (100dvh - var(--vit-splash-offset)));
	}

	.stage .frame {
		position: sticky;
		top: var(--vit-splash-offset);
		height: calc(var(--device-h) - var(--vit-splash-offset));
		height: calc(100dvh - var(--vit-splash-offset));
		box-sizing: border-box;
		overflow: hidden;
	}

	.stage .rail {
		display: block;
		position: absolute;
		inset: 0;
	}

	/* A node's row. A passed area and the open one count from the top (the
	   open one stands right under the ones before it); one still to come
	   counts up from the foot. Moving between two steps is `top` changing. */
	.rail li {
		position: absolute;
		/* Beside the line: the node's edge on the line's, never over it. */
		left: var(--vit-area-line);
		top: calc(var(--vit-area-top) + var(--row) * var(--vit-area-step));
		transform: translateY(-50%);
		transition: top var(--vit-slide-ms) var(--vit-area-ease);
	}

	.rail li.upcoming {
		top: calc(100% - var(--vit-area-foot) - var(--row) * var(--vit-area-step));
	}

	/* The tick from the node to the name, under the node. */
	.rail li::before {
		content: '';
		position: absolute;
		top: 50%;
		left: calc(var(--vit-area-node) / 2);
		width: calc(
			var(--vit-area-gutter) - var(--vit-area-line) - var(--vit-area-node) / 2 - 0.8125rem
		);
		height: 1px;
		background: var(--color-navy);
	}

	.rail a {
		position: relative;
		display: flex;
		align-items: center;
		gap: calc(var(--vit-area-gutter) - var(--vit-area-line) - var(--vit-area-node));
		color: var(--color-navy);
		text-decoration: none;
	}

	.node {
		flex: 0 0 auto;
		width: var(--vit-area-node);
		height: var(--vit-area-node);
		--vit-marker-size: var(--vit-area-node);
	}

	.node :global(svg) {
		display: block;
		width: 100%;
		height: 100%;
	}

	/* The name: a small light line while its area is closed, the area's
	   heading while it is open — one element, growing and shrinking in
	   place as its row changes. */
	.label {
		font-size: var(--vit-area-closed);
		font-weight: var(--vit-weight-thin);
		letter-spacing: -0.01em;
		line-height: var(--leading-tight);
		white-space: nowrap;
		transition: font-size var(--vit-slide-ms) var(--vit-area-ease);
	}

	.rail li.current .label {
		font-size: var(--vit-area-open);
	}

	.rail a:focus-visible {
		outline: 2px solid var(--color-brand);
		outline-offset: 4px;
	}

	/* The areas lie over each other in the frame, each with its heading on
	   its own row of the rail (`--vit-area-row`, its index: where its name
	   stands while it is open). Only the open one's content shows. */
	.stage .sections {
		height: 100%;
	}

	.stage .sections :global(section.area) {
		position: absolute;
		inset: 0;
		/* The heading's middle on the row: half the open name's line above it. */
		padding-block: calc(
				var(--vit-area-top) + var(--vit-area-row) * var(--vit-area-step) - var(--vit-area-open) *
					var(--leading-tight) / 2
			)
			0;
		pointer-events: none;
	}

	/* The rail's label is the name the reader sees; the heading keeps its
	   place and its role. */
	.stage .sections :global(section.area h3) {
		opacity: 0;
	}

	/* The fold: an area's content is drawn from its top edge down as it
	   opens, and back up as it closes, fading with it — and the content of
	   one still to come waits UNDER ITS NAME at the foot, so it rises with
	   the name and unfolds beneath it, clear of the one folding away above
	   (both edges move on the one curve, and never meet). */
	.stage .sections :global(section.area .layout) {
		opacity: 0;
		clip-path: inset(0 0 100% 0);
		transition:
			opacity var(--vit-slide-ms) var(--vit-area-ease),
			clip-path var(--vit-slide-ms) var(--vit-area-ease),
			transform var(--vit-slide-ms) var(--vit-area-ease);
	}

	.stage .sections :global(section.area.upcoming .layout) {
		transform: translateY(var(--vit-area-drop));
	}

	.stage .sections :global(section.area.current) {
		pointer-events: auto;
	}

	.stage .sections :global(section.area.current .layout) {
		opacity: 1;
		clip-path: inset(0 0 0 0);
	}

	.stage .see-all {
		position: absolute;
		right: calc(3 * var(--vit-corner-tile) + 0.8125rem);
		bottom: 3rem;
		margin: 0;
		padding: 0;
	}

	@media (max-width: 900px) {
		.areas {
			--vit-area-node: 1.25rem;
			--vit-area-gutter: 2.75rem;
			--vit-area-line: 1px;
		}

		.frame {
			padding-inline: var(--space-3);
		}

		.decor {
			display: none;
		}

		.see-all {
			padding-inline-end: 0;
		}
	}
</style>
