<script module lang="ts">
	import type { CopyEditFor } from '../../content/pages.js';

	/** What a CMS may open on /get-involved/contact: its two copy blocks. */
	export interface ContactPageEdit {
		copy?: CopyEditFor<'get-involved'>;
	}
</script>

<script lang="ts">
	import type { PageCopy } from '../../content/pages.js';
	import Editable from '../../edit/Editable.svelte';
	import ContactForm, { type ContactFormInstance } from '../contact/ContactForm.svelte';
	import PageShell from '../layout/PageShell.svelte';
	import CopyIntro from '../ui/CopyIntro.svelte';

	/**
	 * The contact form's own page — where /get-involved's «Send us a mail»
	 * leads. A heading, a line of introduction and the form; nothing else,
	 * so the form is the first thing a reader who came to write can reach.
	 *
	 * Its copy is two blocks of the `get-involved` page (`contact_heading`,
	 * `contact_intro`): the form left that page, its words stayed that
	 * page's rows, so a CMS edits them where it always did. The form arrives
	 * preflighted by the host against its own schema (the website's
	 * `contactForm.preflight(...)`; a CMS mirror passes the package's inert
	 * mock) — the one prop the hosts fill differently.
	 */
	interface Props {
		content: Pick<PageCopy<'get-involved'>, 'contact_heading' | 'contact_intro'>;
		form: ContactFormInstance;
		edit?: ContactPageEdit;
	}

	let { content, form, edit }: Props = $props();
</script>

<PageShell title={content.contact_heading} variant="form">
	<Editable edit={edit?.copy?.('contact_heading')} value={content.contact_heading}>
		{#snippet children(text, attrs)}<h1 {...attrs}>{text}</h1>{/snippet}
	</Editable>
	<CopyIntro text={content.contact_intro} edit={edit?.copy?.('contact_intro')} />
	<ContactForm {form} />
</PageShell>
