<script lang="ts">
	import type { PageItemData } from '../../../content/types.js';
	import { setEditAdapter } from '../../../edit/context.js';
	import { EDIT_CHROME } from '../../../edit/live/index.js';
	import type { CollectionRef, EditAdapter } from '../../../edit/types.js';
	import FeatureList from '../../features/FeatureList.svelte';
	import type { FeatureVariant, PageItemEditMap } from '../../features/FeatureItem.svelte';
	import type { ScatterPreset } from '../../ui/scatter-presets.js';

	/** Test-only host for FeatureList under a test-owned adapter; `adapter: null` = read-only app. */
	interface Props {
		items: PageItemData[];
		variant?: FeatureVariant;
		scatter?: ScatterPreset;
		adapter?: EditAdapter | null;
		editFor?: (item: PageItemData) => PageItemEditMap | undefined;
		collection?: CollectionRef;
	}

	let { items, variant, scatter, adapter = null, editFor, collection }: Props = $props();

	// Context is set once at init, on purpose — tests swap adapters by remounting.
	// svelte-ignore state_referenced_locally
	if (adapter) setEditAdapter(adapter, EDIT_CHROME);
</script>

<div style="width: 1200px">
	<FeatureList {items} {variant} {scatter} {editFor} {collection} />
</div>
