<script module lang="ts">
	import type { CopyEditFor } from '../../content/pages.js';
	import type { CollaboratorData, TeamMemberData } from '../../content/types.js';
	import type { CollectionRef } from '../../edit/types.js';
	import type { CollaboratorEditMap } from '../team/CollaboratorList.svelte';
	import type { TeamMemberEditMap } from '../team/TeamMemberCard.svelte';

	/**
	 * What a CMS may open on /who-we-are. `memberFor` answers per row, so a
	 * host reads the identity it put on `TeamMemberData.id`; `collaborators`
	 * names the list's collection, which turns on its add slot and removes.
	 */
	export interface WhoWeArePageEdit {
		copy?: CopyEditFor<'who-we-are'>;
		memberFor?: (member: TeamMemberData) => TeamMemberEditMap | undefined;
		collaboratorFor?: (collaborator: CollaboratorData) => CollaboratorEditMap | undefined;
		collaborators?: CollectionRef;
		/** The featured members' collection: the field's add slot and each portrait's remove. */
		members?: CollectionRef;
	}
</script>

<script lang="ts">
	import { getUiConfig } from '../../config/context.js';
	import type { PageCopy, PageMedia } from '../../content/pages.js';
	import Editable from '../../edit/Editable.svelte';
	import PageShell from '../layout/PageShell.svelte';
	import CollaboratorList from '../team/CollaboratorList.svelte';
	import TeamFigureField from '../team/TeamFigureField.svelte';
	import TeamPortrait from '../team/TeamPortrait.svelte';
	import CopyIntro from '../ui/CopyIntro.svelte';
	import ImageCollage from '../ui/ImageCollage.svelte';
	import PageDecor from '../ui/PageDecor.svelte';
	import Scatter from '../ui/Scatter.svelte';

	/**
	 * The team page: the team as portraits on the field's canvas, the board
	 * as greyscale portraits in a fixed stagger, and who the foundation has
	 * collaborated with beside the page's own pictures.
	 *
	 * The split into `featured` and `board` is the website's load's (one
	 * `isBoard` filter each), so the module takes the two lists rather than
	 * re-deciding. The team keeps the canvas the figures had — each row's
	 * `figureX` / `figureY` / `figureZ`, draggable where the host saves
	 * placements — with a `TeamPortrait` at each place; the board's places
	 * are a `Scatter` preset, decided by a member's index and stored nowhere.
	 * `media.collaborators` is the page's slot of that name (`page_media`):
	 * empty, the list simply runs alone.
	 */
	interface Props {
		content: PageCopy<'who-we-are'>;
		/** The page's own pictures, per declared slot. */
		media: PageMedia<'who-we-are'>;
		featured: TeamMemberData[];
		board: TeamMemberData[];
		collaborators: CollaboratorData[];
		edit?: WhoWeArePageEdit;
	}

	let { content, media, featured, board, collaborators, edit }: Props = $props();

	const config = getUiConfig();
	const msg = $derived(config.messages);
</script>

<div class="decorated">
	<PageDecor preset="who-we-are" />
	<PageShell title={msg.nav_whoWeAre()}>
		<!-- Not editable in place: a caret in a heading nobody can see is a
		     trap. The key is the nav's, and edits where the nav's wording does. -->
		<h1 class="page-title">{msg.nav_whoWeAre()}</h1>

		<section aria-labelledby="team-heading">
			<Editable edit={edit?.copy?.('team_heading')} value={content.team_heading}>
				{#snippet children(text, attrs)}
					<h2 class="section-heading" id="team-heading" {...attrs}>{text}</h2>
				{/snippet}
			</Editable>
			<CopyIntro text={content.team_intro} edit={edit?.copy?.('team_intro')} />
			<TeamFigureField
				class="featured"
				as="portrait"
				shapes={false}
				members={featured}
				editFor={edit?.memberFor}
				collection={edit?.members}
			/>
		</section>

		<section aria-labelledby="board-heading">
			<Editable edit={edit?.copy?.('board_heading')} value={content.board_heading}>
				{#snippet children(text, attrs)}
					<h2 class="section-heading" id="board-heading" {...attrs}>{text}</h2>
				{/snippet}
			</Editable>
			<div class="measure">
				<CopyIntro text={content.board_intro} edit={edit?.copy?.('board_intro')} />
			</div>
			<div class="board">
				<Scatter items={board} preset="cast" key={(member) => member.slug}>
					{#snippet item(member)}
						<TeamPortrait {member} variant="board" edit={edit?.memberFor?.(member)} />
					{/snippet}
				</Scatter>
			</div>
		</section>

		<section aria-labelledby="collaborators-heading">
			<Editable edit={edit?.copy?.('collaborators_heading')} value={content.collaborators_heading}>
				{#snippet children(text, attrs)}
					<h2 class="section-heading" id="collaborators-heading" {...attrs}>{text}</h2>
				{/snippet}
			</Editable>
			<div class="collaborators" class:alone={media.collaborators.length === 0}>
				<CollaboratorList
					{collaborators}
					editFor={edit?.collaboratorFor}
					collection={edit?.collaborators}
				/>
				{#if media.collaborators.length > 0}
					<div class="pictures"><ImageCollage images={media.collaborators} /></div>
				{/if}
			</div>
		</section>
	</PageShell>
</div>

<style>
	/* The box the margin décor fills; the page's column paints above it. */
	.decorated {
		position: relative;
	}

	.decorated > :global(.page) {
		position: relative;
		z-index: 1;
	}

	/* The design titles the page by its sections («Meet the team»); the h1
	   names it for the outline and for assistive technology, not for the eye. */
	.page-title {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	section {
		margin-bottom: var(--space-6);
	}

	.measure {
		max-width: 32rem;
	}

	.board {
		margin-top: var(--space-4);
	}

	.collaborators {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
		gap: var(--space-5);
		align-items: start;
	}

	.collaborators.alone {
		grid-template-columns: minmax(0, 1fr);
	}

	@media (max-width: 720px) {
		.collaborators {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
