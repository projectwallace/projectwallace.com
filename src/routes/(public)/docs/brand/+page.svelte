<script lang="ts">
	import Seo from '#lib/components/Seo.svelte'
	import MarkdownContent from '#lib/components/MarkdownContent.svelte'
	import Heading from '#lib/components/Heading.svelte'
	import Button from '#lib/components/Button.svelte'
	import FilterGroup from '#lib/components/FilterGroup.svelte'
	import FilterOption from '#lib/components/FilterOption.svelte'
	import Empty from '#lib/components/Empty.svelte'
	import { FILTERS, get_logo_groups } from './logos.ts'

	const SHOW_ALL = 'all'
	const logo_groups = get_logo_groups()
	const total = logo_groups.reduce((sum, group) => sum + group.logos.length, 0)

	let selected = $state({ medium: SHOW_ALL, size: SHOW_ALL, color: SHOW_ALL, outline: SHOW_ALL })

	// Groups without matches stay on the page so that links to them keep working
	let filtered_groups = $derived(
		logo_groups.map((group) => ({
			...group,
			logos: group.logos.filter((logo) =>
				FILTERS.every(({ key }) => selected[key] === SHOW_ALL || selected[key] === logo[key])
			)
		}))
	)
	let visible = $derived(filtered_groups.reduce((sum, group) => sum + group.logos.length, 0))
</script>

<Seo
	title="Brand assets - Docs"
	description="Download the Project Wallace logo: horizontal, vertical and mark-only, in versions for web and print."
/>

<article>
	<MarkdownContent>
		<Heading element={'h1'}>Brand assets</Heading>

		<p>Writing or talking about Project Wallace? Here is our logo in every layout and color.</p>

		<ul>
			<li><strong>Web, large</strong> has a striped W, for headers, hero images and slides.</li>
			<li><strong>Web, small</strong> has a solid W that stays readable in navigation bars, footers and icons.</li>
			<li><strong>Print</strong> has the finest stripes, for paper, stickers and merchandise.</li>
			<li><strong>Print, 8 cm</strong> has fewer, thicker stripes, for prints of about 8 cm.</li>
		</ul>

		<p>Jump to a layout:</p>

		<ul>
			{#each logo_groups as group (group.id)}
				<li><a href="#{group.id}">{group.title}</a></li>
			{/each}
		</ul>

		<Heading element={'h2'}>The story behind the logo</Heading>
		<p>
			For roughly 13 years we did not have a logo. Until Christmas 2026, when a spark of inspiration triggered the
			current design. The summary:
		</p>
		<ul>
			<li>The <q>W</q> obviously stands for <q>Wallace</q>, our name</li>
			<li>
				The logo consists of two <code>/</code> (forward slash) characters, emphasizing our relationship with code
			</li>
			<li>
				On larger dimensions we give the <code>\</code> (backslash characters) less emphasis by giving them a sort of line-gradient
			</li>
			<li>We put our brand name beside or underneath the logo mark, if space allows</li>
		</ul>
	</MarkdownContent>

	<section aria-labelledby="filter-title">
		<Heading element="h2" id="filter-title">Filter logos</Heading>
		<div class="filters">
			{#each FILTERS as filter (filter.key)}
				<FilterGroup>
					<legend>{filter.title}</legend>
					<FilterOption name="logo-{filter.key}" value={SHOW_ALL} bind:group={selected[filter.key]}>All</FilterOption>
					{#each filter.options as option (option.value)}
						<FilterOption name="logo-{filter.key}" value={option.value} bind:group={selected[filter.key]}>
							{option.label}
						</FilterOption>
					{/each}
				</FilterGroup>
			{/each}
			<p role="status">Showing {visible} of {total} logos</p>
		</div>
	</section>

	{#each filtered_groups as group (group.id)}
		<section id={group.id} aria-labelledby="{group.id}-title">
			<Heading element="h2" id="{group.id}-title">{group.title}</Heading>
			<p>{group.description}</p>

			{#if group.logos.length > 0}
				<ul class="logos" role="list">
					{#each group.logos as logo (logo.filename)}
						<li>
							<div class={['preview', logo.surface, { small: logo.detail === 'small' }]}>
								<img src={logo.url} alt="{group.title}: {logo.title}" loading="lazy" />
							</div>
							<div class="details">
								<Heading element="h3">{logo.title}</Heading>
								<Button element="a" variant="secondary" size="sm" href={logo.url} download={logo.filename}>
									<!-- One wrapper, so the hidden text does not add a flex gap to the button -->
									<span>Download {logo.format}<span class="sr-only">: {group.title}, {logo.title}</span></span>
								</Button>
							</div>
						</li>
					{/each}
				</ul>
			{:else}
				<Empty>No logos in this layout match your filters.</Empty>
			{/if}
		</section>
	{/each}
</article>

<style>
	article {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-12);
	}

	.filters {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: var(--space-4);

		& legend {
			padding-inline: var(--space-1);
			font-weight: var(--font-bold);
		}

		& [role='status'] {
			flex-basis: 100%;
		}
	}

	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-4);
		scroll-margin-block-start: var(--space-8);
	}

	.logos {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr));
		gap: var(--space-4);

		& > li {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: auto 1fr;
			background-color: var(--bg-200);
		}
	}

	.preview {
		display: grid;
		place-items: center;
		block-size: 12rem;
		padding: var(--space-6);

		/* These show the surface a logo is made for, so they must not follow the site theme */
		&.light {
			background-color: var(--white);
		}

		&.dark {
			background-color: var(--gray-900);
		}

		& img {
			inline-size: 100%;
			block-size: 7rem;
			object-fit: contain;
		}

		&.small img {
			block-size: 3rem;
		}
	}

	.details {
		display: grid;
		grid-template-rows: 1fr auto;
		justify-items: start;
		gap: var(--space-3);
		padding: var(--space-4);
	}
</style>
