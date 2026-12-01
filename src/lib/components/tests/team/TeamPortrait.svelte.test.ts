import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import type { TeamMemberData } from '../../../content/types.js';
import { entityEdit, entityProperty } from '../../../edit/helpers.js';
import { samplePortraitMember } from '../../../fixtures.js';
import TeamPortrait from '../../team/TeamPortrait.svelte';
import { AFFORDANCES, fullAdapter, mountPage } from '../pages/helpers.js';

const member: TeamMemberData = { ...samplePortraitMember, id: 7 };

describe('TeamPortrait', () => {
	it("stands the photo on the row's tile and names the member, role and bio beside it", () => {
		render(TeamPortrait, { member });

		expect(document.querySelector('h3')?.textContent).toBe(member.name);
		expect(document.querySelector('.role')?.textContent).toBe(member.role);
		expect(document.querySelector('.bio')?.textContent).toBe(member.bio);
		expect(document.querySelector('.tile svg')?.getAttribute('data-marker')).toBe(
			'quarter-magenta'
		);
		// The name is the heading; the picture repeats nobody.
		expect(document.querySelector('.picture img')?.getAttribute('alt')).toBe('');
	});

	it('keeps the quote in the document and makes the portrait a tab stop for it', () => {
		render(TeamPortrait, { member });

		expect(document.querySelector('blockquote')?.textContent).toBe(member.quote);
		expect(document.querySelector('article')?.getAttribute('tabindex')).toBe('0');
	});

	it('shows the bubble on keyboard focus, not only under the pointer', async () => {
		render(TeamPortrait, { member });
		const bubble = document.querySelector<HTMLElement>('blockquote');
		if (!bubble) throw new Error('no bubble');

		expect(getComputedStyle(bubble).visibility).toBe('hidden');
		document.querySelector<HTMLElement>('article')?.focus();
		await expect.poll(() => getComputedStyle(bubble).visibility).toBe('visible');
	});

	it('without a quote: no bubble and no tab stop', () => {
		render(TeamPortrait, { member: { ...member, quote: null } });

		expect(document.querySelector('blockquote')).toBeNull();
		expect(document.querySelector('article')?.hasAttribute('tabindex')).toBe(false);
	});

	it('without a stored tile: one is drawn from the slug, the same every time', () => {
		const first = render(TeamPortrait, { member: { ...member, tile: null } });
		const drawn = first.container.querySelector('.tile svg');
		expect(drawn).not.toBeNull();
		const second = render(TeamPortrait, { member: { ...member, tile: null } });
		const again = second.container.querySelector('.tile svg');
		expect(again?.getAttribute('data-marker')).toBe(drawn?.getAttribute('data-marker'));
		expect(again?.getAttribute('data-ground')).toBe(drawn?.getAttribute('data-ground'));
	});

	it('a hatched tile keeps its stripes: the hue paints the stripes, never the whole square', () => {
		render(TeamPortrait, { member: { ...member, tile: 'hatch-navy' } });
		const shape = document.querySelector('.tile .shape');
		expect(shape && getComputedStyle(shape).fill).toMatch(/^url\(/);
	});

	it('the photo is a cut-out: whole, in greyscale, rising above its tile, with no ground of its own', () => {
		render(TeamPortrait, { member });
		const img = document.querySelector<HTMLElement>('.picture img');
		const picture = document.querySelector<HTMLElement>('.picture');
		if (!img || !picture) throw new Error('no picture');
		const style = getComputedStyle(img);
		expect(style.objectFit).toBe('contain');
		expect(style.filter).toBe('grayscale(1)');
		expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
		expect(img.getBoundingClientRect().top).toBeLessThan(picture.getBoundingClientRect().top);
	});

	it('the quote is in the bubble piece by piece, and reads whole', () => {
		render(TeamPortrait, { member });
		const bubble = document.querySelector('blockquote');
		expect(bubble?.querySelectorAll('.piece').length).toBeGreaterThan(3);
		expect(bubble?.textContent).toBe(member.quote);
	});

	it('board: greyscale, no tile and no role, whatever the row stores', () => {
		render(TeamPortrait, { member, variant: 'board' });

		expect(document.querySelector('.tile')).toBeNull();
		expect(document.querySelector('.role')).toBeNull();
		const img = document.querySelector<HTMLElement>('.picture img');
		expect(img && getComputedStyle(img).filter).toBe('grayscale(1)');
	});

	it('read-only renders no affordance, with or without descriptors', () => {
		const inline = entityEdit('team_members', 7, 'ca');
		const bare = mountPage(TeamPortrait, { props: { member } });
		const described = mountPage(TeamPortrait, {
			props: { member, edit: { role: inline('role'), quote: inline('quote') } }
		});

		expect(bare.container.querySelectorAll(AFFORDANCES)).toHaveLength(0);
		expect(described.container.innerHTML).toBe(bare.container.innerHTML);
	});

	it('editing: role, bio and quote in place — an empty quote included — and the tile in the panel', () => {
		const inline = entityEdit('team_members', 7, 'ca');
		const { container } = mountPage(TeamPortrait, {
			props: {
				member: { ...member, quote: null },
				edit: {
					role: inline('role'),
					bio: inline('bio'),
					quote: inline('quote'),
					tile: entityProperty('team_members', 7)('tile', {
						type: 'select',
						label: 'Fons',
						nullable: true
					})
				}
			},
			adapter: fullAdapter()
		});

		expect(container.querySelectorAll('[contenteditable]')).toHaveLength(3);
		expect(container.querySelector('blockquote')).not.toBeNull();
		// The bubble being typed into is no hover state, and the article no tab stop.
		expect(container.querySelector('.quote-open')).not.toBeNull();
		expect(container.querySelector('article')?.hasAttribute('tabindex')).toBe(false);
		expect(container.querySelector('.vit-edit-frame')).not.toBeNull();
	});

	it("where the record opens the host's form, nothing edits in place and an empty quote draws nothing", () => {
		const inline = entityEdit('team_members', 7, 'ca');
		const { container } = mountPage(TeamPortrait, {
			props: {
				member: { ...member, quote: null },
				edit: {
					role: inline('role'),
					quote: inline('quote'),
					record: { entity: 'team_members', id: 7 }
				}
			},
			adapter: { ...fullAdapter(), openRecord: vi.fn() }
		});

		expect(container.querySelectorAll('[contenteditable]')).toHaveLength(0);
		expect(container.querySelector('blockquote')).toBeNull();
	});
});
