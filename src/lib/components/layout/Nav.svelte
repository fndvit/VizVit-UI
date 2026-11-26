<script lang="ts">
	import { getUiConfig } from '../../config/context.js';
	import type { SiteLink } from '../../config/types.js';
	import AddSlot from '../../edit/chrome/AddSlot.svelte';
	import LinkEdit from '../../edit/chrome/LinkEdit.svelte';
	import { collectionEditing } from '../../edit/collection.svelte.js';
	import type { CollectionRef, EditDescriptor } from '../../edit/types.js';
	import { currentPage } from '../../utils/paths.js';
	import BrandMark from '../ui/BrandMark.svelte';
	import GhostButton from '../ui/GhostButton.svelte';
	import Link from '../ui/Link.svelte';
	import type { SiteLinkEditMap } from './site-link-edit.js';

	interface Props {
		/**
		 * Primary navigation entries. A prop rather than a package constant:
		 * the host app owns its routes and re-derives the labels when its
		 * locale changes (the foundation site wraps `siteLinks()` in $derived).
		 */
		links: SiteLink[];
		/** Logged-in account shown as a menu item linking to /account. */
		account?: { displayName: string } | null;
		/** The URL highlighting reads from. Only tests and stories pass one. */
		url?: URL;
		/**
		 * Edit descriptors for the link LABELS — a function because the host
		 * owns both the routes and the message keys behind them. While the
		 * adapter is editing, a link with a descriptor swaps for a button that
		 * opens the LINK MODAL (see LinkEdit) — every half of the entry edits
		 * in that one gesture.
		 */
		editFor?: (link: SiteLink) => EditDescriptor | undefined;
		/** The modal's Adreça/Ordre rows and removal per link — see LinkEdit. */
		propertiesFor?: (link: SiteLink) => SiteLinkEditMap | undefined;
		/** Names the links' collection; with `applyOp`, turns on add/remove. */
		collection?: CollectionRef;
	}

	let {
		links,
		account = null,
		url = undefined,
		editFor = undefined,
		propertiesFor = undefined,
		collection
	}: Props = $props();

	const config = getUiConfig();

	// The structural half — add slot and per-link removal — shared with every
	// other editable list; see collectionEditing.
	const list = collectionEditing<SiteLink, SiteLinkEditMap>(() => ({
		collection,
		editFor: propertiesFor
	}));

	const msg = $derived(config.messages);

	let isMenuOpen = $state(false);

	// The localhost fallback keeps a provider-less render (a story, a bare
	// test) standing: nothing highlights, nothing crashes.
	const currentUrl = $derived(url ?? config.url() ?? new URL('http://localhost/'));
	const currentPath = $derived(config.canonicalPathname(currentUrl));
	const current = $derived(currentPage(currentPath));
	const isCurrent = (href: string): boolean => current.isCurrent(href);

	const MENU_TOGGLE_ID = 'site-menu-toggle';

	// Nav renders in the root layout, so it is never remounted and `isMenuOpen`
	// survives every client-side navigation. Reading the path here is what
	// subscribes this effect to it: without it, the menu a reader opened stays
	// expanded over the page they navigated to, still asserting aria-expanded,
	// with the whole menu to tab back through to reach the new content.
	$effect(() => {
		void currentPath;
		isMenuOpen = false;
	});

	function closeOnEscape(event: KeyboardEvent): void {
		if (event.key !== 'Escape' || !isMenuOpen) return;
		isMenuOpen = false;
		// Focus is inside the menu that just disappeared; put it back on the
		// control that opened it. GhostButton spreads its rest props onto the
		// button, so the id reaches the real element.
		document.getElementById(MENU_TOGGLE_ID)?.focus();
	}
</script>

<svelte:window onkeydown={closeOnEscape} />

<header class="header">
	<nav class="band-bar" aria-label={msg.nav_mainLabel()}>
		<span class="logo">
			<Link href="/" aria-label={msg.nav_home()}>
				<BrandMark />
				<span class="visually-hidden">{config.siteName}</span>
			</Link>
		</span>

		<GhostButton
			id={MENU_TOGGLE_ID}
			class="menu-toggle"
			aria-expanded={isMenuOpen}
			aria-controls="site-menu"
			onclick={() => (isMenuOpen = !isMenuOpen)}
		>
			{msg.nav_menuLabel()}
		</GhostButton>

		<div class="menu" id="site-menu" class:open={isMenuOpen}>
			<ul class="links">
				<!-- Home first, as in the footer: the mark links there too, but a
				     reader looks for the word. -->
				<li>
					<Link
						href="/"
						data-label={msg.nav_home()}
						aria-current={isCurrent('/') ? 'page' : undefined}
					>
						{msg.nav_home()}
					</Link>
				</li>
				{#each links as link (link.href)}
					{@const map = list.mapFor(link)}
					<li>
						<!-- One gesture: clicking the entry opens the modal that edits
						     its text, destination, order and removal together. -->
						<LinkEdit
							text={{ edit: editFor?.(link), value: link.label }}
							href={{ descriptor: map?.href, value: link.href }}
							extras={map?.order
								? [{ descriptor: map.order, value: String(link.order ?? 0) }]
								: undefined}
							removeOp={map?.removeOp}
							label={map?.label ?? link.label}
						>
							{#snippet control()}
								<Link
									href={link.href}
									data-label={link.label}
									aria-current={isCurrent(link.href) ? 'page' : undefined}
								>
									{link.label}
								</Link>
							{/snippet}
						</LinkEdit>
					</li>
				{/each}
				{#if list.add}
					<li>
						<AddSlot op={list.add} />
					</li>
				{/if}
			</ul>

			{#if account}
				<ul class="account" aria-label={msg.account_navLabel()}>
					<li>
						<Link href="/account" aria-current={isCurrent('/account') ? 'page' : undefined}>
							{account.displayName}
						</Link>
					</li>
				</ul>
			{/if}

			<!-- A switcher needs something to switch to: a host offering one
			     language (its `locales`) gets none. -->
			{#if config.locales.length > 1}
				<ul class="locales" aria-label={msg.lang_switcherLabel()}>
					{#each config.locales as locale (locale)}
						<li>
							<Link
								href={currentPath + currentUrl.search}
								{locale}
								data-sveltekit-reload
								aria-current={config.locale() === locale ? 'true' : undefined}
							>
								{locale}
							</Link>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	</nav>
</header>

<style>
	/* Always at the top: the page scrolls under it. Its height is what
	   `--vit-splash-offset` names, so the splash and the timeline's stage
	   size themselves under it. */
	.header {
		position: sticky;
		top: 0;
		z-index: var(--z-raised);
		background: var(--color-surface);
		box-shadow: var(--vit-nav-shadow);
	}

	/* The bar is exactly the height the token names: the mark (5rem wide)
	   centred in it, as the design draws it. */
	nav {
		display: flex;
		align-items: center;
		gap: var(--space-4);
		flex-wrap: wrap;
		box-sizing: border-box;
		min-height: var(--vit-splash-offset);
		padding-block: 0;
	}

	/* The mark at the nav's height; the name is in the link for screen readers. */
	.logo :global(a) {
		display: block;
		width: 5rem;
		text-decoration: none;
	}

	/* The mark at the left edge, everything else at the right. */
	.menu {
		display: flex;
		flex: 1;
		align-items: center;
		justify-content: flex-end;
		gap: var(--space-4);
	}

	ul {
		list-style: none;
		display: flex;
		gap: 1.25rem;
		margin: 0;
		padding: 0;
	}

	/* The current page is the bold one — no rule under it. A link holds the
	   width of its bold form at all times (the hidden copy of its label), so
	   moving between pages never nudges its neighbours. */
	.links :global(a) {
		display: inline-flex;
		flex-direction: column;
		text-decoration: none;
		color: var(--vit-site-ink);
		font-size: var(--vit-type-nav);
		font-weight: var(--vit-weight-light, 300);
		line-height: 1.2;
		white-space: nowrap;
		padding: var(--space-1) 0;
	}

	.links :global(a[data-label])::after {
		content: attr(data-label);
		height: 0;
		overflow: hidden;
		visibility: hidden;
		font-weight: var(--vit-weight-bold, 700);
		user-select: none;
		pointer-events: none;
	}

	.links :global(a[aria-current='page']) {
		font-weight: var(--vit-weight-bold, 700);
	}

	.account :global(a) {
		text-decoration: none;
		color: var(--color-ink-secondary);
		font-weight: 600;
		padding: var(--space-1) 0;
		transition: color var(--transition-fast);
	}

	.account :global(a:hover) {
		color: var(--color-ink);
	}

	.account :global(a[aria-current='page']) {
		color: var(--color-ink);
		font-weight: 700;
	}

	.locales :global(a) {
		text-decoration: none;
		color: var(--color-ink-muted);
		text-transform: uppercase;
		font-size: var(--text-sm);
		padding: var(--space-1);
	}

	.locales :global(a[aria-current='true']) {
		color: var(--color-brand);
		font-weight: 700;
	}

	nav :global(.menu-toggle) {
		display: none;
	}

	@media (max-width: 720px) {
		nav :global(.menu-toggle) {
			display: block;
			margin-left: auto;
		}

		.menu {
			display: none;
			flex-basis: 100%;
			flex-direction: column;
			align-items: flex-start;
		}

		.menu.open {
			display: flex;
			padding-block-end: var(--space-3);
		}

		.links {
			flex-direction: column;
		}
	}
</style>
