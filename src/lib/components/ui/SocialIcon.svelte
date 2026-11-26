<script lang="ts" module>
	/**
	 * The networks a site can link to from its footer, each with its glyph —
	 * simple solid marks on a 24×24 box, in the text's colour. A closed set:
	 * a new network is a package change, so a host cannot name one that would
	 * render as nothing.
	 */
	const GLYPHS = {
		instagram: {
			name: 'Instagram',
			path: 'M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.3-3.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z'
		},
		linkedin: {
			name: 'LinkedIn',
			path: 'M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm1.5 7.5V18h3V9.5zM7 5.2a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5zm3.5 4.3V18h3v-4.6c0-1.2.7-1.9 1.6-1.9s1.4.7 1.4 1.9V18h3v-5.2c0-2.3-1.3-3.6-3.2-3.6-1.2 0-2.1.5-2.8 1.4V9.5z'
		},
		x: {
			name: 'X',
			path: 'M17.6 3h3.1l-6.8 7.8L22 21h-6.3l-4.9-6.4L5.2 21H2.1l7.3-8.3L1.7 3h6.4l4.4 5.9zm-1.1 16.1h1.7L7.1 4.8H5.3z'
		},
		youtube: {
			name: 'YouTube',
			path: 'M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.28 5 12 5 12 5s-6.28 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.76 1.77C5.72 19 12 19 12 19s6.28 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z'
		}
	} as const;

	export type SocialNetwork = keyof typeof GLYPHS;

	/** Every network with a glyph, for a host validating what it stores. */
	export const SOCIAL_NETWORKS = Object.keys(GLYPHS) as SocialNetwork[];

	/** The network's own name — a brand, so the same in every language. */
	export const socialName = (network: SocialNetwork): string => GLYPHS[network].name;
</script>

<script lang="ts">
	interface Props {
		network: SocialNetwork;
		/** The side of the square, in px. */
		size?: number;
	}

	let { network, size = 24 }: Props = $props();
</script>

<svg
	viewBox="0 0 24 24"
	width={size}
	height={size}
	fill="currentColor"
	fill-rule="evenodd"
	aria-hidden="true"
	data-network={network}
>
	<path d={GLYPHS[network].path} />
</svg>
