import { describe, expect, it } from 'vitest';
import { samplePageCopy } from '../../../fixtures.js';
import { createRemoteFormMock } from '../../../testing/remote-form.js';
import type { ContactFormInstance } from '../../contact/ContactForm.svelte';
import ContactPage from '../../pages/ContactPage.svelte';
import {
	AFFORDANCES,
	copyEditFor,
	fullAdapter,
	host,
	labelOf,
	mountPage,
	textOf
} from './helpers.js';

const content = samplePageCopy('get-involved');
const form = createRemoteFormMock<ContactFormInstance>();
const props = { content, form };

describe('ContactPage', () => {
	it('titles itself from its heading block and renders the intro and the form', async () => {
		const { container } = mountPage(ContactPage, { props });
		const page = host(container);

		await expect.poll(() => document.title).toBe(`${content.contact_heading} — ViT`);
		expect(textOf(page, 'h1')).toEqual([content.contact_heading]);
		expect(page.textContent).toContain(content.contact_intro);
		expect(page.querySelector('form.form-stack')).not.toBeNull();
	});

	it('renders zero editing affordances, and byte-identically whether or not descriptors are passed', () => {
		const bare = mountPage(ContactPage, { props });
		const described = mountPage(ContactPage, {
			props: { ...props, edit: { copy: copyEditFor('get-involved') } }
		});

		expect(host(bare.container).querySelectorAll(AFFORDANCES)).toHaveLength(0);
		expect(host(described.container).innerHTML).toBe(host(bare.container).innerHTML);
	});

	it('opens its two blocks under the get-involved page they are rows of', () => {
		const { container } = mountPage(ContactPage, {
			props: { ...props, edit: { copy: copyEditFor('get-involved') } },
			adapter: fullAdapter()
		});

		expect(labelOf(host(container), 'h1')).toBe('Bloc contact_heading');
	});
});
