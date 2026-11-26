import { describe, expect, it } from 'vitest';
import { sampleProjectArticle, sampleProjectStory } from '../../../fixtures.js';
import { entityEdit } from '../../../edit/helpers.js';
import type { ProjectArticleEdit } from '../../../content/types.js';
import ProjectPage from '../../pages/ProjectPage.svelte';
import {
	AFFORDANCES,
	fullAdapter,
	host,
	labelOf,
	messageEdit,
	mountPage,
	textOf
} from './helpers.js';

const project = sampleProjectStory;
const props = { project };
const edit: ProjectArticleEdit = (() => {
	const field = entityEdit('projects', project.id, 'ca');
	return {
		title: field('title', { label: 'Títol' }),
		excerpt: field('excerpt', { label: 'Resum' }),
		body: field('body', { format: 'richtext', label: 'Cos' }),
		storyFor: (index) => ({
			text: field(`story.${index}.text`, { format: 'richtext', label: `Text ${index}` }),
			caption: field(`story.${index}.caption`, { label: `Peu ${index}` })
		})
	};
})();

describe('ProjectPage, read-only', () => {
	it('titles itself from the project and renders the way back, kicker, header, story, share and the preview', async () => {
		const { container } = mountPage(ProjectPage, { props });
		const page = host(container);

		await expect.poll(() => document.title).toBe(`${project.title} — ViT`);
		expect(textOf(page, '.kicker')).toEqual(['Entre bastidors']);
		expect(textOf(page, 'h1')).toEqual([project.title]);
		expect(textOf(page, '.excerpt')).toEqual([project.excerpt]);
		const back = page.querySelector('.back .vertical-label a')!;
		expect(back.getAttribute('href')).toBe('/what-we-do');
		expect(back.querySelector('strong')?.textContent).toBe('Què fem');
		expect(page.querySelectorAll('.story-body .story-figure')).toHaveLength(2);
		expect(textOf(page, '.story-text h2')).toEqual(['Els esbossos']);
		expect(page.querySelector('.share')).not.toBeNull();
		const preview = page.querySelector<HTMLAnchorElement>('aside a.page-preview')!;
		expect(preview.getAttribute('href')).toBe(project.externalUrl);
		expect(preview.querySelector('.visually-hidden')?.textContent).toBe('aqli.example.org/index ↗');
	});

	it('reads the body as the story of a project that has none yet', () => {
		const { container } = mountPage(ProjectPage, { props: { project: sampleProjectArticle } });
		const page = host(container);

		expect(page.querySelectorAll('.story-figure')).toHaveLength(0);
		expect(textOf(page, '.story-text h2')).toEqual(['Context']);
	});

	it('keeps the preview column without an external URL — the frame, not a link — and omits the story with neither blocks nor body', () => {
		const { container } = mountPage(ProjectPage, {
			props: {
				project: { ...project, externalUrl: null, previewImageUrl: null, body: null, story: [] }
			}
		});
		const page = host(container);

		expect(page.querySelector('aside a')).toBeNull();
		expect(page.querySelector('aside .page-preview .placeholder')).not.toBeNull();
		expect(page.querySelector('.story-body')).toBeNull();
	});

	it('renders zero editing affordances, and byte-identically whether or not descriptors are passed', () => {
		const bare = mountPage(ProjectPage, { props });
		const described = mountPage(ProjectPage, {
			props: { ...props, edit },
			config: { messageEdit }
		});

		expect(host(bare.container).querySelectorAll(AFFORDANCES)).toHaveLength(0);
		expect(host(described.container).innerHTML).toBe(host(bare.container).innerHTML);
	});
});

describe('ProjectPage, editing', () => {
	it('routes title and excerpt inline, each story block by its index, and the two wordings through messageEdit', () => {
		const { container } = mountPage(ProjectPage, {
			props: { ...props, edit },
			adapter: fullAdapter(),
			config: { messageEdit }
		});
		const page = host(container);

		expect(labelOf(page, 'h1')).toBe('Títol');
		expect(labelOf(page, '.excerpt')).toBe('Resum');
		expect(labelOf(page, '.kicker')).toBe('Text projects_storyKicker');
		expect(page.querySelectorAll('.story-text .edit-row button')).toHaveLength(3);
		expect(labelOf(page, 'figcaption')).toBe('Peu 1');
		expect(labelOf(page, '.back .action-label')).toBe('Text projects_backToWhatWeDo');
		expect(page.querySelector('.back a')).toBeNull();
	});

	it('opens the body of a project that has no story yet', () => {
		const { container } = mountPage(ProjectPage, {
			props: { project: sampleProjectArticle, edit },
			adapter: fullAdapter(),
			config: { messageEdit }
		});

		expect(host(container).querySelectorAll('.story-text .edit-row button')).toHaveLength(1);
	});
});
