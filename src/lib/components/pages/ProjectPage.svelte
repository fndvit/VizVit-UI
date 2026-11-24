<script lang="ts">
	import { getUiConfig } from '../../config/context.js';
	import type { ProjectArticleData, ProjectArticleEdit } from '../../content/types.js';
	import ActionLabel from '../../edit/ActionLabel.svelte';
	import Editable from '../../edit/Editable.svelte';
	import PageShell from '../layout/PageShell.svelte';
	import PagePreview from '../projects/PagePreview.svelte';
	import StoryBody from '../projects/StoryBody.svelte';
	import ShareRow from '../ui/ShareRow.svelte';
	import VerticalLabel from '../ui/VerticalLabel.svelte';

	/**
	 * A project's «behind the scenes»: the way back set on its side up the
	 * left edge, the kicker over the title, the excerpt as the opening
	 * paragraph, the story as blocks of text and pictures (`StoryBody`), the
	 * share row — and, when the project points somewhere, the live page's
	 * preview staying in view beside it all (`PagePreview`).
	 *
	 * Whether a project HAS a page is the host's load's decision (`hasStory`:
	 * a project with neither story nor body 404s there).
	 */
	interface Props {
		project: ProjectArticleData;
		/**
		 * What a CMS may open on a project's own page: title and excerpt
		 * inline, each story block through `storyFor`, and the body — the one
		 * block of a project with no story yet — as rich text.
		 */
		edit?: ProjectArticleEdit;
	}

	let { project, edit }: Props = $props();

	const config = getUiConfig();
	const msg = $derived(config.messages);
</script>

<PageShell title={project.title} description={project.excerpt} variant="article">
	<div class="project" class:previewed={Boolean(project.externalUrl)}>
		<p class="back">
			<ActionLabel
				edit={config.messageEdit?.('projects_backToWhatWeDo')}
				value={msg.projects_backToWhatWeDo()}
			>
				{#snippet control()}
					<VerticalLabel text={msg.projects_backToWhatWeDo()} href="/what-we-do" caps={false} />
				{/snippet}
			</ActionLabel>
		</p>

		<div class="story">
			<header>
				<Editable
					edit={config.messageEdit?.('projects_storyKicker')}
					value={msg.projects_storyKicker()}
				>
					{#snippet children(text, attrs)}<p class="kicker" {...attrs}>{text}</p>{/snippet}
				</Editable>
				<Editable edit={edit?.title} value={project.title}>
					{#snippet children(text, attrs)}<h1 {...attrs}>{text}</h1>{/snippet}
				</Editable>
				<Editable edit={edit?.excerpt} value={project.excerpt}>
					{#snippet children(text, attrs)}<p class="excerpt" {...attrs}>{text}</p>{/snippet}
				</Editable>
			</header>

			<StoryBody story={project.story} body={project.body} {edit} />

			<ShareRow title={project.title} />
		</div>

		{#if project.externalUrl}
			<aside>
				<PagePreview href={project.externalUrl} imageUrl={project.previewImageUrl} />
			</aside>
		{/if}
	</div>
</PageShell>

<style>
	.project {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: var(--space-5);
		align-items: start;
	}

	.project.previewed {
		grid-template-columns: auto minmax(0, 2.6fr) minmax(0, 1fr);
	}

	/* The way back stays beside the story for as long as it scrolls. */
	.back {
		margin: 0;
		position: sticky;
		top: calc(var(--vit-splash-offset) + var(--space-4));
	}

	.story {
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
		min-width: 0;
	}

	.kicker {
		margin: 0;
		font-size: var(--text-sm);
	}

	h1 {
		margin: 0 0 var(--space-3);
		font-size: var(--text-xl);
		font-weight: 700;
	}

	.excerpt {
		margin: 0;
		max-width: 34rem;
		font-size: var(--text-sm);
	}

	/* The preview's column is as tall as the story, so its sticky link has
	   the whole story to travel. */
	aside {
		align-self: stretch;
	}

	@media (max-width: 900px) {
		.project,
		.project.previewed {
			grid-template-columns: 1fr;
		}

		.back {
			position: static;
		}

		/* On its side it would take a row of its own height; lay it flat. */
		.back :global(.vertical-label) {
			writing-mode: horizontal-tb;
			transform: none;
		}
	}
</style>
