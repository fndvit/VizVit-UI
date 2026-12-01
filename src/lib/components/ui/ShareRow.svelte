<script lang="ts">
	import { getUiConfig } from '../../config/context.js';
	import SocialIcon from './SocialIcon.svelte';

	/**
	 * The page URL and the clipboard are parameters, not module-scope reads.
	 * The remote forms already substitute this way (`form?: typeof defaultForm`);
	 * routing state never did, which is why the copy branches below — the reset
	 * timeout and the rejected write — had no test.
	 */
	interface Props {
		/** Title used in the share text. */
		title: string;
		/** The URL being shared. Only tests and stories pass one. */
		url?: string;
		/** Only tests and stories pass one. */
		writeClipboard?: (text: string) => Promise<void>;
		/** How long the "copied" confirmation stays up. */
		copiedResetMs?: number;
	}

	let {
		title,
		url = undefined,
		writeClipboard = (text) => navigator.clipboard.writeText(text),
		copiedResetMs = 2000
	}: Props = $props();

	const config = getUiConfig();
	const msg = $derived(config.messages);

	let isCopied = $state(false);

	const shareUrl = $derived(url ?? config.url()?.href ?? '');
	const encodedUrl = $derived(encodeURIComponent(shareUrl));
	const encodedTitle = $derived(encodeURIComponent(title));

	async function copyLink(): Promise<void> {
		try {
			await writeClipboard(shareUrl);
			isCopied = true;
			setTimeout(() => (isCopied = false), copiedResetMs);
		} catch {
			isCopied = false;
		}
	}
</script>

<!-- The design's share row: the word over a line of round icon buttons —
     copy the link, LinkedIn, X. Each names itself to a reader that cannot
     see the glyph; the copy button says so when the link is on the clipboard. -->
<div class="share">
	<span class="label">{msg.share_label()}</span>
	<div class="ways">
		<button
			type="button"
			class="way copy"
			class:copied={isCopied}
			aria-label={isCopied ? msg.share_copied() : msg.share_copyLink()}
			title={isCopied ? msg.share_copied() : msg.share_copyLink()}
			onclick={copyLink}
		>
			<!-- The design's link glyph (two chained links), on its 30 box. -->
			<svg viewBox="0 0 30 30" width="30" height="30" fill="currentColor" aria-hidden="true">
				<path
					d="M7 13.2224C7 12.2795 7.37456 11.3753 8.04128 10.7085C8.70801 10.0418 9.61228 9.66725 10.5552 9.66725H15.8879C16.8308 9.66725 17.7351 10.0418 18.4018 10.7085C19.0685 11.3753 19.4431 12.2795 19.4431 13.2224C19.4431 14.1653 19.0685 15.0696 18.4018 15.7363C17.7351 16.403 16.8308 16.7776 15.8879 16.7776H14.7769C14.6001 16.7776 14.4306 16.7074 14.3056 16.5823C14.1806 16.4573 14.1103 16.2878 14.1103 16.111C14.1103 15.9342 14.1806 15.7646 14.3056 15.6396C14.4306 15.5146 14.6001 15.4444 14.7769 15.4444H15.8879C16.4772 15.4444 17.0424 15.2103 17.4591 14.7936C17.8758 14.3769 18.1099 13.8117 18.1099 13.2224C18.1099 12.6331 17.8758 12.0679 17.4591 11.6512C17.0424 11.2345 16.4772 11.0004 15.8879 11.0004H10.5552C10.0229 11.0001 9.5081 11.1909 9.10458 11.5381C8.70106 11.8852 8.43558 12.3657 8.35646 12.8921C8.27734 13.4186 8.38983 13.9559 8.67346 14.4063C8.95709 14.8568 9.39301 15.1905 9.90191 15.3466C9.7597 15.7626 9.67971 16.2052 9.66815 16.6656C8.90454 16.4689 8.228 16.0238 7.74499 15.4005C7.26197 14.7772 6.9999 14.011 7 13.2224ZM20.3301 13.3344C20.3193 13.7833 20.2405 14.2281 20.0964 14.6534C20.6041 14.8106 21.0386 15.1446 21.3212 15.5948C21.6038 16.045 21.7158 16.5815 21.6368 17.1071C21.5578 17.6327 21.2931 18.1126 20.8906 18.4598C20.4881 18.807 19.9746 18.9985 19.4431 18.9996H14.1103C13.521 18.9996 12.9559 18.7655 12.5392 18.3488C12.1225 17.9321 11.8884 17.3669 11.8884 16.7776C11.8884 16.1883 12.1225 15.6231 12.5392 15.2064C12.9559 14.7897 13.521 14.5556 14.1103 14.5556H15.2213C15.3981 14.5556 15.5677 14.4854 15.6927 14.3604C15.8177 14.2354 15.8879 14.0658 15.8879 13.889C15.8879 13.7122 15.8177 13.5427 15.6927 13.4177C15.5677 13.2926 15.3981 13.2224 15.2213 13.2224H14.1103C13.1674 13.2224 12.2632 13.597 11.5965 14.2637C10.9297 14.9304 10.5552 15.8347 10.5552 16.7776C10.5552 17.7205 10.9297 18.6247 11.5965 19.2915C12.2632 19.9582 13.1674 20.3328 14.1103 20.3328H19.4431C20.3089 20.3332 21.145 20.0177 21.7947 19.4454C22.4444 18.8732 22.8629 18.0835 22.9718 17.2246C23.0806 16.3657 22.8723 15.4966 22.386 14.7804C21.8996 14.0641 21.1686 13.55 20.3301 13.3344Z"
				/>
			</svg>
		</button>
		<a
			class="way"
			href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
			rel="external noopener"
			target="_blank"
			aria-label="LinkedIn"
			title="LinkedIn"
		>
			<SocialIcon network="linkedin" size={16} />
		</a>
		<a
			class="way"
			href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
			rel="external noopener"
			target="_blank"
			aria-label="X"
			title="X"
		>
			<SocialIcon network="x" size={16} />
		</a>
	</div>
	<span class="visually-hidden" role="status">{isCopied ? msg.share_copied() : ''}</span>
</div>

<style>
	/* The word, bold at the body's size, over the icons — 9 between. */
	.share {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.5625rem;
		padding-block: var(--space-3);
		color: var(--color-navy);
	}

	.label {
		font-size: var(--vit-type-body);
		font-weight: var(--vit-weight-bold);
		line-height: 1.2;
	}

	.ways {
		display: flex;
		align-items: center;
		gap: 1.125rem;
	}

	/* A 30 ring in the brand's magenta, the glyph the same colour inside. */
	.way {
		display: grid;
		place-items: center;
		box-sizing: border-box;
		width: 1.875rem;
		height: 1.875rem;
		padding: 0;
		border: 2px solid currentColor;
		border-radius: 50%;
		background: none;
		color: var(--color-brand);
		cursor: pointer;
		transition:
			background-color var(--transition-fast),
			color var(--transition-fast);
	}

	/* The link glyph is drawn on the ring's own 30 box. */
	.copy svg {
		display: block;
		margin: -2px;
	}

	.way:hover,
	.way.copied {
		background: var(--color-brand);
		color: var(--color-surface);
		border-color: var(--color-brand);
	}

	.way:focus-visible {
		outline: 2px solid var(--color-navy);
		outline-offset: 3px;
	}

	@media (prefers-reduced-motion: reduce) {
		.way {
			transition: none;
		}
	}
</style>
