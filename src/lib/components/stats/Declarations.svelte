<script lang="ts">
	import { format_number, format_percentage } from '#lib/format-number.ts'
	import { summarize } from '@projectwallace/css-analyzer'
	import type { CssAnalysis } from '#lib/analyze-css.ts'
	import { Header, Panel } from '#lib/components/Panel/index.ts'
	import Heading from '#lib/components/Heading.svelte'
	import { StatsList, Item } from '#lib/components/stats-list/index.ts'
	import DefinitionList from './DefinitionList.svelte'
	import ValueCountList from './ValueCountList.svelte'
	import { with_locations } from '#lib/analysis-locations.ts'
	import Empty from '../Empty.svelte'

	interface Props {
		declarations?: CssAnalysis['declarations']
		importants?: CssAnalysis['importants']
	}

	let { declarations = Object.create(null), importants = Object.create(null) }: Props = $props()

	let { total, total_unique } = $derived(declarations)
	let { uniqueness_ratio } = $derived(summarize(declarations))
</script>

<div id="declarations">
	<Heading element="h2">Declarations</Heading>

	<div class="report-section">
		<Panel>
			<Heading element="h3">Declarations</Heading>
			<StatsList>
				<Item key="Total" value={format_number(total)} />
				<Item
					key="Unique"
					value={format_number(total_unique)}
					secondary_value="{format_number(uniqueness_ratio * 100, { decimals: 2 })}%"
				/>
			</StatsList>
		</Panel>

		<Panel id={'importants'}>
			<Header>
				<Heading element="h3">!important</Heading>
				<DefinitionList
					stats={[
						{ name: 'Total', value: format_number(importants.total) },
						{
							name: 'Unique',
							value: format_number(importants.total_unique),
							ratio: summarize(importants).uniqueness_ratio
						},
						{ name: '% of total', value: format_percentage(total === 0 ? 0 : importants.total / total) }
					]}
				/>
			</Header>
			{#if importants.total > 0}
				<ValueCountList id={'importants-list'} unique={with_locations(importants)} node_type="declaration" />
			{:else}
				<Empty element="p">No importants found</Empty>
			{/if}
		</Panel>
	</div>
</div>
