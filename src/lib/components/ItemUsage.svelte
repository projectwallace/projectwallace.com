<script lang="ts">
	import CssSlide from '#lib/components/CssSlide.svelte'
	import { format_number } from '#lib/format-number.ts'
	import Empty from '#lib/components/Empty.svelte'
	import { create_keyboard_list } from './use-keyboard-list.svelte.ts'
	import { get_css_state } from '#lib/css-state.svelte.ts'
	import { highlight_css } from '#lib/components/use-css-highlight.ts'

	// svelte-ignore non_reactive_update
	let table_scroller: HTMLDivElement
	let css_state = get_css_state()
	let {
		elements: { root, item }
	} = create_keyboard_list({
		scroll_selected_item_into_view: false
	})

	$effect(() => {
		if (css_state.selected_item !== undefined && table_scroller !== undefined) {
			// Scroll table back to top after changes
			table_scroller.scrollTo(0, 0)
		}
	})

	function onchange({ active_index }: { value: string | number; active_index: number }) {
		css_state.select_location_at(active_index)
	}
</script>

{#if css_state.selected_item !== undefined}
	<div class="panes" data-testid="inspector">
		<div class="table-scroller scroll-container" bind:this={table_scroller}>
			<table>
				<thead>
					<tr>
						<th scope="col">Value</th>
						<th scope="col" class="location" aria-sort="ascending">Line</th>
					</tr>
				</thead>
				{#key css_state.selected_item.locations}
					<tbody use:root={{ onchange }}>
						{#each css_state.selected_item.locations as location, index}
							{@const css = css_state.css.substring(location.offset, location.offset + location.length)}
							{@const selected = index === css_state.selected_location}
							<tr aria-selected={selected ? 'true' : 'false'} use:item={{ value: String(location.offset) }}>
								<td
									class="value specimen"
									use:highlight_css={{
										css,
										node_type: css_state.selected_item_node_type,
										enabled: false
									}}
								>
									<!-- Technically this should contain a <code> with the specimen, but the amount of DOM nodes is too damn high -->
									{css}
								</td>
								<td class="location" aria-label={`line ${location.line} column ${location.column}`}>
									{format_number(location.line)}:{format_number(location.column)}
								</td>
							</tr>
						{/each}
					</tbody>
				{/key}
			</table>
		</div>
		{#if css_state.selected_location !== undefined}
			<CssSlide
				css={css_state.css}
				highlight_location={css_state.selected_item.locations.at(css_state.selected_location)}
				allow_copy_highlighted
				on_close={() => css_state.unselect_location()}
			/>
		{/if}
	</div>
{:else}
	<div class="empty">
		<Empty>Click any value in the report to see it's location(s) in the source CSS.</Empty>
	</div>
{/if}

<style>
	.panes {
		display: grid;
		grid-template-columns: minmax(10px, 1fr) min(50ch, 50%);
		block-size: 100%;
		max-block-size: 100%;
	}

	.table-scroller {
		block-size: 100%;
		overflow: auto;
		contain: strict;
		overscroll-behavior-block: contain;
	}

	.empty {
		margin: var(--space-4);
	}

	table {
		inline-size: 100%;
		color: var(--fg-100);
		border-collapse: collapse;
		font-size: var(--size-specimen);
		--item-usage-location-width: 12ch;
	}

	thead {
		position: sticky;
		inset-block-start: 0;
		inset-inline-start: 0;
		inset-inline-end: 0;
		z-index: 2;
	}

	tbody tr {
		cursor: pointer;

		&:nth-child(even) {
			background-color: var(--uneven-tr-bg);
		}
	}

	td,
	th {
		text-align: start;
		padding-block: var(--space-1);
		padding-inline: var(--space-2);
		vertical-align: top;
		max-inline-size: 50%;
	}

	td {
		border-width: var(--border-width-sm);
		border-style: var(--border-style-solid);
		border-color: var(--fg-500);
		position: relative;
	}

	td.value {
		inline-size: calc(100% - var(--item-usage-location-width));
		max-inline-size: calc(40cqi - var(--item-usage-location-width));
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		color: inherit;
		letter-spacing: -0.05em;
		font-size: var(--size-specimen);
	}

	td.location {
		border-inline-end-width: 0;
		inline-size: var(--item-usage-location-width);
		font-variant-numeric: tabular-nums;
	}

	th {
		background-color: var(--bg-200);

		&:not(:last-of-type) {
			border-inline-end-width: var(--border-width-sm);
			border-inline-end-style: var(--border-style-solid);
			border-inline-end-color: var(--fg-500);
		}
	}

	.location {
		text-decoration: underline;
		white-space: nowrap;
	}
</style>
