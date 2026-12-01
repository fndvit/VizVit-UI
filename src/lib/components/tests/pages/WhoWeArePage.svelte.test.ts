import { describe, expect, it } from 'vitest';
import type { CollaboratorData, TeamMemberData } from '../../../content/types.js';
import {
	sampleCollaborators,
	sampleMember,
	samplePageCopy,
	sampleWhoWeAreMedia
} from '../../../fixtures.js';
import WhoWeArePage from '../../pages/WhoWeArePage.svelte';
import {
	AFFORDANCES,
	copyEditFor,
	fullAdapter,
	host,
	labelOf,
	messageEdit,
	mountPage,
	rowSpy,
	textOf
} from './helpers.js';

const content = samplePageCopy('who-we-are');
const featured = [sampleMember, { ...sampleMember, slug: 'pere', name: 'Pere' }];
const board = [{ ...sampleMember, slug: 'joana', name: 'Joana', isBoard: true }];
const collaborators = sampleCollaborators.map((row, index) => ({ ...row, id: index + 1 }));
const media = sampleWhoWeAreMedia;
const props = { content, media, featured, board, collaborators };

describe('WhoWeArePage, read-only', () => {
	it('titles itself from the nav key and renders the three sections from copy', async () => {
		const { container } = mountPage(WhoWeArePage, { props });
		const page = host(container);

		await expect.poll(() => document.title).toBe('Qui som — ViT');
		expect(textOf(page, 'h1')).toEqual(['Qui som']);
		expect(textOf(page, 'h2')).toEqual([
			content.team_heading,
			content.board_heading,
			content.collaborators_heading
		]);
		expect(textOf(page, '.intro')).toEqual([content.team_intro, content.board_intro]);
		// Portraits both: the team on the field's canvas, the board in its
		// stagger, greyscale and without a role.
		expect(page.querySelectorAll('.featured .vit-team-portrait')).toHaveLength(featured.length);
		expect(page.querySelectorAll('.featured figure')).toHaveLength(0);
		expect(page.querySelectorAll('.board .vit-team-portrait.board')).toHaveLength(board.length);
		expect(page.querySelectorAll('.board .role')).toHaveLength(0);
		expect(page.querySelectorAll('.collaborators ul > li')).toHaveLength(collaborators.length);
		// The page's own pictures, beside the list, and the margin décor behind.
		expect(page.querySelectorAll('.pictures img')).toHaveLength(media.collaborators.length);
		expect(page.querySelector('.page-decor')?.getAttribute('data-preset')).toBe('who-we-are');
	});

	it('runs the collaborators alone when the page has no pictures of its own', () => {
		const { container } = mountPage(WhoWeArePage, {
			props: { ...props, media: { collaborators: [] } }
		});
		const page = host(container);

		expect(page.querySelector('.pictures')).toBeNull();
		expect(page.querySelector('.collaborators.alone')).not.toBeNull();
	});

	it('renders zero editing affordances, and byte-identically whether or not descriptors are passed', () => {
		const bare = mountPage(WhoWeArePage, { props });
		const described = mountPage(WhoWeArePage, {
			props: {
				...props,
				edit: { copy: copyEditFor('who-we-are'), collaborators: { entity: 'collaborators' } }
			},
			config: { messageEdit }
		});

		expect(host(bare.container).querySelectorAll(AFFORDANCES)).toHaveLength(0);
		expect(host(described.container).innerHTML).toBe(host(bare.container).innerHTML);
	});
});

describe('WhoWeArePage, editing', () => {
	it('routes copy, asks memberFor per portrait and collaboratorFor per row, and offers the add slots', () => {
		const memberFor = rowSpy<TeamMemberData>();
		const collaboratorFor = rowSpy<CollaboratorData>();
		const { container } = mountPage(WhoWeArePage, {
			props: {
				...props,
				edit: {
					copy: copyEditFor('who-we-are'),
					memberFor,
					collaboratorFor,
					collaborators: { entity: 'collaborators' },
					members: { entity: 'team_members' }
				}
			},
			adapter: fullAdapter(),
			config: { messageEdit }
		});
		const page = host(container);

		// The h1 is for the outline, not the eye: no caret where nobody can see one.
		expect(page.querySelector('h1')?.hasAttribute('contenteditable')).toBe(false);
		expect(labelOf(page, '#team-heading')).toBe('Bloc team_heading');
		expect(labelOf(page, '#collaborators-heading')).toBe('Bloc collaborators_heading');
		expect(memberFor.mock.calls.map(([m]) => m)).toEqual([...featured, ...board]);
		expect(collaboratorFor.mock.calls.map(([c]) => c)).toEqual(collaborators);
		// The collection refs reach the lists: one trailing add slot each (the
		// figures' and the collaborators'), one remove per identified row.
		expect(page.querySelectorAll('button.add')).toHaveLength(2);
		expect(page.querySelectorAll('.featured button.add')).toHaveLength(1);
		expect(page.querySelectorAll('.collaborators ul .vit-edit-frame')).toHaveLength(
			collaborators.length
		);
	});
});
