<script lang="ts">
	import { getUiConfig } from '../../config/context.js';
	import ActionLabel from '../../edit/ActionLabel.svelte';
	import Editable from '../../edit/Editable.svelte';
	import WordedLink from '../../edit/chrome/WordedLink.svelte';
	import { AUTH_PATHS, withNewsletterIntent } from '../../forms/transport.js';
	import type { NewsletterToggleFormInstance } from './AccountPanel.svelte';
	import Button from '../ui/Button.svelte';
	import FormResultSlot from '../ui/FormResultSlot.svelte';
	import Link from '../ui/Link.svelte';
	import LocaleField from '../ui/LocaleField.svelte';
	import TileMosaic from '../ui/TileMosaic.svelte';

	/**
	 * The newsletter band, as the design draws it: a pale band between two
	 * strips of big tiles in navy, the mark's pink and cream — the heading
	 * with the blurb under it on the left; on the right the way in, drawn as
	 * the design's field with its arrow, and the privacy line under it. The
	 * tiles are décor.
	 */
	interface Props {
		/** From the root layout: null when logged out. */
		account?: { displayName: string; newsletterSubscribed: boolean } | null;
		/** The remote form the host layout passes in. */
		newsletterToggleForm: NewsletterToggleFormInstance;
	}

	let { account = null, newsletterToggleForm }: Props = $props();

	const config = getUiConfig();
	const msg = $derived(config.messages);

	// The newsletter is registered-users-only (the account email is already
	// verified — no app mail needed). Logged out, the band routes to the auth
	// pages carrying the intent as ?newsletter=1 (never an email in a URL).
	const f = $derived(newsletterToggleForm);

	/** The band's tiles: the brand's three, the pink being the mark's. */
	const HUES = [
		'var(--color-navy)',
		'var(--color-navy)',
		'var(--vit-brand-mark)',
		'var(--color-cream)',
		'var(--color-cream)'
	];
</script>

<section class="newsletter" aria-labelledby="newsletter-title">
	<div class="mosaic top" aria-hidden="true">
		<TileMosaic cols={20} rows={1} seed={23} density={0.5} hues={HUES} />
	</div>
	<div class="inner band">
		<div class="content">
			<div class="copy">
				<Editable edit={config.messageEdit?.('newsletter_title')} value={msg.newsletter_title()}>
					{#snippet children(text, attrs)}<h2 id="newsletter-title" {...attrs}>{text}</h2>{/snippet}
				</Editable>
				<Editable edit={config.messageEdit?.('newsletter_intro')} value={msg.newsletter_intro()}>
					{#snippet children(text, attrs)}<p class="intro" {...attrs}>{text}</p>{/snippet}
				</Editable>
			</div>

			<div class="entry">
				{#if account === null}
					<p class="prompt">
						<Editable
							edit={config.messageEdit?.('newsletter_promptLoggedOut')}
							value={msg.newsletter_promptLoggedOut()}
						>
							{#snippet children(text, attrs)}<span {...attrs}>{text}</span>{/snippet}
						</Editable>
					</p>
					<!-- The destinations are OPTIONAL catalog keys added after these
				     components first shipped; a host without them keeps the
				     built-in paths, and the intent query rides on whatever the key
				     resolves to. -->
					<p class="ways">
						<WordedLink
							text="comments_signupLink"
							href="comments_signupLinkHref"
							fallback={AUTH_PATHS.signup}
						>
							{#snippet link(href, text)}
								<Link href={withNewsletterIntent(href)} class="way primary">{text}</Link>
							{/snippet}
						</WordedLink>
						<WordedLink
							text="comments_loginLink"
							href="comments_loginLinkHref"
							fallback={AUTH_PATHS.login}
						>
							{#snippet link(href, text)}
								<Link href={withNewsletterIntent(href)} class="way">{text}</Link>
							{/snippet}
						</WordedLink>
					</p>
				{:else if account.newsletterSubscribed}
					<p class="prompt">
						<Editable
							edit={config.messageEdit?.('newsletter_subscribedNote')}
							value={msg.newsletter_subscribedNote()}
						>
							{#snippet children(text, attrs)}<span {...attrs}>{text}</span>{/snippet}
						</Editable>
						<ActionLabel
							edit={config.messageEdit?.('account_navLabel')}
							value={msg.account_navLabel()}
						>
							{#snippet control()}<Link href="/account">{msg.account_navLabel()}</Link>{/snippet}
						</ActionLabel>
					</p>
				{:else}
					<form {...f}>
						<input {...f.fields.action.as('hidden', 'subscribe')} />
						<LocaleField field={f.fields.locale} />
						<ActionLabel
							edit={config.messageEdit?.('account_newsletterSubscribe')}
							value={msg.account_newsletterSubscribe()}
						>
							{#snippet control()}
								<Button type="submit" pending={f.pending}>
									{msg.account_newsletterSubscribe()}
								</Button>
							{/snippet}
						</ActionLabel>
					</form>
					{#if f.result}
						<div class="feedback-slot">
							<FormResultSlot
								result={f.result}
								successMessage={msg.account_newsletterSuccessOn()}
							/>
						</div>
					{/if}
				{/if}

				<Editable
					edit={config.messageEdit?.('newsletter_privacy')}
					value={msg.newsletter_privacy()}
				>
					{#snippet children(text, attrs)}<p class="privacy" {...attrs}>{text}</p>{/snippet}
				</Editable>
			</div>
		</div>
	</div>
	<div class="mosaic bottom" aria-hidden="true">
		<TileMosaic cols={20} rows={2} seed={29} density={0.45} hues={HUES} />
	</div>
</section>

<style>
	/* 409px at 1440: a strip of tiles (one tile, 72px), the copy, a strip
	   again (120px of it showing). */
	.newsletter {
		overflow: clip;
		background: var(--vit-newsletter-band);
		color: var(--vit-site-ink);
	}

	.mosaic {
		overflow: hidden;
	}

	.mosaic.top {
		aspect-ratio: 20 / 1;
	}

	.mosaic.bottom {
		aspect-ratio: 12 / 1;
	}

	/* Set in from the nav's edges like the footer under it (235px at 1440). */
	.inner {
		padding-block: 2.5rem 3rem;
		padding-inline: calc(var(--space-3) + clamp(0rem, 7.3vw, 6.625rem));
	}

	.content {
		display: grid;
		grid-template-columns: minmax(0, 32.5rem) minmax(0, 30.75rem);
		justify-content: space-between;
		gap: var(--space-4) var(--space-5);
		align-items: start;
	}

	h2 {
		margin: 0 0 0.5rem;
		font-size: var(--vit-type-display);
		font-weight: var(--vit-weight-xthin, 100);
		line-height: 1.2;
	}

	.intro {
		margin: 0;
		font-size: var(--vit-type-h3);
		font-weight: var(--vit-weight-thin, 200);
		line-height: 1.2;
		color: var(--vit-newsletter-ink);
	}

	.intro :global(strong) {
		font-weight: var(--vit-weight-medium, 500);
	}

	/* The way in sits level with the heading's middle. */
	.entry {
		padding-block-start: 1.3rem;
	}

	.prompt {
		margin: var(--space-2) 0 0;
		font-size: var(--vit-type-caption);
		font-weight: var(--vit-weight-light, 300);
	}

	/* The ways in: the first drawn as the design's field — a thin navy
	   outline, 37px tall, rounded — with the arrow after it; the second a
	   plain link under it. */
	.ways {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-2);
		margin: 0;
	}

	.ways :global(a.way.primary),
	form :global(button) {
		position: relative;
		display: flex;
		align-items: center;
		box-sizing: border-box;
		width: calc(100% - 3.625rem);
		max-width: 27.1875rem;
		height: 2.3125rem;
		padding: 0 1.25rem;
		border: 1px solid var(--vit-site-ink);
		border-radius: 8px;
		background: rgb(255 255 255 / 0.1);
		color: var(--vit-site-ink);
		font-size: var(--vit-type-lead);
		font-weight: var(--vit-weight-thin, 200);
		line-height: 1.3;
		text-align: start;
		text-decoration: none;
	}

	.ways :global(a.way.primary) {
		align-self: stretch;
	}

	/* The arrow after the field: a 43px hairline with its head. */
	.ways :global(a.way.primary)::after,
	.ways :global(a.way.primary)::before {
		content: '';
		position: absolute;
		top: 50%;
		pointer-events: none;
	}

	.ways :global(a.way.primary)::after {
		left: calc(100% + 0.9375rem);
		width: 2.6875rem;
		height: 1px;
		background: currentColor;
	}

	.ways :global(a.way.primary)::before {
		left: calc(100% + 0.9375rem + 2.6875rem - 0.5rem);
		width: 0.45rem;
		height: 0.45rem;
		border-top: 1px solid currentColor;
		border-right: 1px solid currentColor;
		transform: translateY(-50%) rotate(45deg);
	}

	.ways :global(a.way:not(.primary)) {
		font-size: var(--vit-type-caption);
		font-weight: var(--vit-weight-light, 300);
		color: var(--vit-site-ink);
	}

	.ways :global(a.way:focus-visible),
	form :global(button:focus-visible) {
		outline: 2px solid var(--vit-site-ink);
		outline-offset: 3px;
	}

	form {
		display: flex;
		gap: var(--space-2);
		flex-wrap: wrap;
	}

	.feedback-slot {
		margin-top: var(--space-3);
	}

	/* Under the field, ending where the field ends. */
	.privacy {
		max-width: 27.1875rem;
		margin: var(--space-2) 0 0;
		font-size: var(--vit-type-caption);
		font-weight: var(--vit-weight-light, 300);
		text-align: end;
		color: var(--color-ink);
	}

	@media (max-width: 900px) {
		.content {
			grid-template-columns: minmax(0, 1fr);
		}

		.entry {
			padding-block-start: 0;
		}

		.privacy {
			text-align: start;
		}

		.mosaic.top {
			aspect-ratio: 10 / 1;
		}

		.mosaic.bottom {
			aspect-ratio: 6 / 1;
		}
	}
</style>
