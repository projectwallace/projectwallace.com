<script lang="ts">
	import Empty from '#lib/components/Empty.svelte'
	import Hunk from './CssDiffHunk.svelte'
	import DiffStat from './DiffStat.svelte'
	import { diff_css, type StructuredPatch } from '#lib/diff-css.ts'
	import { remove_ranges } from '#lib/components/use-css-highlight.ts'

	interface Props {
		old_css?: string
		new_css?: string
	}

	let { old_css = ``, new_css = '' }: Props = $props()

	let patch = $derived.by<StructuredPatch | undefined>(() => {
		if (old_css.length > 0 && new_css.length > 0) {
			return diff_css(old_css, new_css)
		}
	})

	// The hunks add their ranges to CSS.highlights, which is a global registry. This diff owns
	// every range its hunks added, so it can drop them in one go (Highlight.clear()) instead of
	// the hunks deleting thousands of ranges one by one, which is very slow in Firefox.
	const own_ranges = new Map<string, Set<StaticRange>>()

	function register_range(token_type: string, range: StaticRange) {
		let highlight = window.CSS.highlights.get(token_type)
		if (!highlight) {
			highlight = new Highlight()
			window.CSS.highlights.set(token_type, highlight)
		}
		highlight.add(range)

		let own = own_ranges.get(token_type)
		if (!own) {
			own = new Set()
			own_ranges.set(token_type, own)
		}
		own.add(range)
	}

	// Runs before the DOM updates, so the previous diff's ranges are gone before the new hunks
	// register theirs. Also runs on unmount.
	$effect.pre(() => {
		void patch
		return () => {
			for (const [token_type, own] of own_ranges) {
				remove_ranges(window.CSS.highlights.get(token_type), own)
			}
		}
	})
</script>

{#if patch !== undefined}
	{#if patch.hunks.length === 0}
		<div data-testid="no-diff-detected">
			<Empty>No changes detected</Empty>
		</div>
	{:else}
		<DiffStat additions={patch.lines_added} deletions={patch.lines_removed} />

		<div class="wrapper">
			<!-- Keyed so a new patch re-creates the hunks (and their ranges) instead of updating rows in place -->
			{#each patch.hunks as hunk (hunk)}
				<Hunk {hunk} {register_range} />
			{/each}
		</div>
	{/if}
{/if}

<style>
	.wrapper {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-1);
		margin-block-start: var(--space-4);
		overflow-x: auto;
	}
</style>
