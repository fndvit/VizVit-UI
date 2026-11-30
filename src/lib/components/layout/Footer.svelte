<script lang="ts">
	import { getUiConfig } from '../../config/context.js';
	import type { SiteLink } from '../../config/types.js';
	import ActionLabel from '../../edit/ActionLabel.svelte';
	import AddSlot from '../../edit/chrome/AddSlot.svelte';
	import LinkEdit from '../../edit/chrome/LinkEdit.svelte';
	import { collectionEditing } from '../../edit/collection.svelte.js';
	import Editable from '../../edit/Editable.svelte';
	import type { CollectionRef, EditDescriptor } from '../../edit/types.js';
	import { currentPage } from '../../utils/paths.js';
	import BrandMark from '../ui/BrandMark.svelte';
	import InlineText from '../ui/InlineText.svelte';
	import Link from '../ui/Link.svelte';
	import SocialIcon, { socialName, type SocialNetwork } from '../ui/SocialIcon.svelte';
	import type { SiteLinkEditMap } from './site-link-edit.js';

	/**
	 * The foot of every page, on the brand's wine: the ViT mark in white
	 * with the foundation's name beside it (`footer_name`, its `**runs**`
	 * bold), and the site's pages as a column at the right — Home first,
	 * then the links, the current page in bold — with the rights line under.
	 * Under the name, the foundation's social networks, each as its glyph in
	 * a white ring, as the design draws them.
	 * The footer sits on the page's own band (`.band`): the mark starts where
	 * the nav's does and the links end where the nav's do.
	 *
	 * The links are a prop rather than a package constant: the host app owns
	 * its routes, and Nav and Footer render the same list — the foundation
	 * site derives both from one `siteLinks()` so the two can never drift.
	 */
	interface Props {
		links: SiteLink[];
		/**
		 * The site's profiles on social networks, in the order to show them.
		 * The host's to give — the package knows the glyphs, not the handles;
		 * none, and the row is not drawn.
		 */
		socials?: { network: SocialNetwork; href: string }[];
		/** The page's URL, to mark the current link; defaults to the config's. */
		url?: URL;
		/** Edit descriptors for the link labels — see Nav. */
		editFor?: (link: SiteLink) => EditDescriptor | undefined;
		/** The modal's Adreça/Ordre rows and removal per link — see LinkEdit. */
		propertiesFor?: (link: SiteLink) => SiteLinkEditMap | undefined;
		/** Names the links' collection; with `applyOp`, turns on add/remove. */
		collection?: CollectionRef;
	}

	let {
		links,
		socials = [],
		url = undefined,
		editFor = undefined,
		propertiesFor = undefined,
		collection
	}: Props = $props();

	const config = getUiConfig();
	const msg = $derived(config.messages);

	// Same structural half as Nav — see collectionEditing.
	const list = collectionEditing<SiteLink, SiteLinkEditMap>(() => ({
		collection,
		editFor: propertiesFor
	}));

	const currentUrl = $derived(url ?? config.url() ?? new URL('http://localhost/'));
	const current = $derived(currentPage(config.canonicalPathname(currentUrl)));
	const isCurrent = (href: string): boolean => current.isCurrent(href);

	// Only an https destination is a profile: anything else is dropped, the
	// `Link` rule for a destination someone else wrote.
	const profiles = $derived(socials.filter((social) => /^https:\/\/[^/\\\s]/.test(social.href)));

	const year = new Date().getFullYear();
</script>

<footer>
	<div class="inner band">
		<div class="brand">
			<Link href="/" aria-label={msg.nav_home()} class="mark"><BrandMark /></Link>
			<Editable edit={config.messageEdit?.('footer_name')} value={msg.footer_name()}>
				{#snippet children(text, attrs)}
					<p class="name" {...attrs}><InlineText {text} {attrs} /></p>
				{/snippet}
			</Editable>
			{#if profiles.length > 0}
				<ul class="socials">
					{#each profiles as social (social.network)}
						<li>
							<a href={social.href} rel="external noopener" aria-label={socialName(social.network)}>
								<SocialIcon network={social.network} size={18} />
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
		<ul class="pages">
			<li>
				<ActionLabel edit={config.messageEdit?.('nav_home')} value={msg.nav_home()}>
					{#snippet control()}
						<Link href="/" aria-current={isCurrent('/') ? 'page' : undefined}>{msg.nav_home()}</Link
						>
					{/snippet}
				</ActionLabel>
			</li>
			{#each links as link (link.href)}
				{@const map = list.mapFor(link)}
				<li>
					<!-- One gesture: the modal edits text, destination, order, removal. -->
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
							<Link href={link.href} aria-current={isCurrent(link.href) ? 'page' : undefined}>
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
		<p class="rights">
			© {year}
			<Editable edit={config.messageEdit?.('footer_rights')} value={msg.footer_rights()}>
				{#snippet children(text, attrs)}<span {...attrs}>{text}</span>{/snippet}
			</Editable>
		</p>
	</div>
</footer>

<style>
	footer {
		background: var(--color-wine);
		color: var(--color-surface);
	}

	/* The design's foot: 449px tall at 1440, its content set in from the
	   nav's edges (the mark starts 235px in, the nav's at 129) — the same
	   inset the newsletter above it keeps. */
	.inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: var(--space-5) var(--space-6);
		align-items: start;
		box-sizing: border-box;
		min-height: 28rem;
		padding-block: 6.375rem var(--space-5);
		padding-inline: calc(var(--space-3) + clamp(0rem, 7.3vw, 6.625rem));
	}

	/* The mark in white: BrandMark reads its colour from the token. */
	.brand {
		--vit-brand-mark: var(--color-surface);

		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		gap: 2.75rem var(--space-2);
	}

	/* The networks: a row of icons under the mark and the name. */
	.socials {
		grid-column: 1 / -1;
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		gap: 1.125rem;
		margin: 0;
		padding: 0;
	}

	/* Each network in a ring: 30px across, a 2px white line. */
	.socials a {
		display: grid;
		place-items: center;
		box-sizing: border-box;
		width: 1.875rem;
		height: 1.875rem;
		border: 2px solid currentColor;
		border-radius: 50%;
		color: inherit;
	}

	.socials a:focus-visible {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}

	.socials :global(svg) {
		display: block;
	}

	.brand :global(a.mark) {
		display: block;
		width: 7.6875rem;
		flex: none;
	}

	.name {
		margin: 0;
		max-width: 12rem;
		font-size: 1.375rem;
		font-weight: var(--vit-weight-light, 300);
		line-height: 1.2;
	}

	.name :global(strong) {
		font-weight: 700;
	}

	.pages {
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		margin: 0;
		padding: 0;
		font-size: var(--vit-type-nav);
		font-weight: var(--vit-weight-light, 300);
		line-height: 1.2;
	}

	.pages :global(a) {
		text-decoration: none;
	}

	.pages :global(a[aria-current='page']) {
		font-weight: var(--vit-weight-bold, 700);
	}

	.rights {
		grid-column: 1 / -1;
		align-self: end;
		margin: 0;
		font-size: var(--text-sm);
		opacity: 0.7;
	}

	@media (max-width: 700px) {
		.inner {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
