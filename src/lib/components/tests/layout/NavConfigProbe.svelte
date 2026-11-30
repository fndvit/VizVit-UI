<script lang="ts">
	import UiProvider from '../../../config/UiProvider.svelte';
	import Nav from '../../layout/Nav.svelte';
	import type { Locale, SiteLink } from '../../../config/types.js';

	/**
	 * Nav under a UiConfig whose canonicalPathname strips a locale prefix —
	 * the shape the foundation site wires with Paraglide's deLocalizeUrl.
	 */
	interface Props {
		links: SiteLink[];
		url: URL;
		/** The languages the host offers; the config's default when unset. */
		locales?: readonly Locale[];
	}

	let { links, url, locales }: Props = $props();

	const config = $derived({
		...(locales ? { locales } : {}),
		canonicalPathname: (u: URL) => u.pathname.replace(/^\/(en|es)(?=\/|$)/, '') || '/'
	});
</script>

<UiProvider {config}>
	<Nav {links} {url} />
</UiProvider>
