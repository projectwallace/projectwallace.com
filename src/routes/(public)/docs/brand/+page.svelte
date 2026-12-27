<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation'
	import { page } from '$app/state'
	import Seo from '#lib/components/Seo.svelte'
	import MarkdownContent from '#lib/components/MarkdownContent.svelte'
	import Heading from '#lib/components/Heading.svelte'
	import Button from '#lib/components/Button.svelte'
	import FilterGroup from '#lib/components/FilterGroup.svelte'
	import FilterOption from '#lib/components/FilterOption.svelte'
	import Empty from '#lib/components/Empty.svelte'
	import { FILTERS, SHOW_ALL, get_logo_groups, matches_filters, parse_filters, with_filters } from './logos.ts'

	const logo_groups = get_logo_groups()
	const total = logo_groups.reduce((sum, group) => sum + group.logos.length, 0)

	const SHOWCASE = ['logo-slashes', 'vertical-slashes', 'mark-slashes-on-light', 'round-slashes-gradient']
	const showcase = logo_groups.flatMap((group) =>
		group.logos.filter((logo) => SHOWCASE.includes(logo.name)).map((logo) => ({ ...logo, group: group.id }))
	)

	let selected = $state(parse_filters(new URLSearchParams()))

	// The page is prerendered without query params, so they can only be read in the browser
	afterNavigate(() => {
		selected = parse_filters(page.url.searchParams)
	})

	function update_url() {
		goto(with_filters(page.url.href, selected), { replace: true, reset: false })
	}

	// Groups without matches stay on the page so that links to them keep working
	let filtered_groups = $derived(
		logo_groups.map((group) => ({
			...group,
			logos: group.logos.filter((logo) => matches_filters(logo, selected))
		}))
	)
	let visible = $derived(filtered_groups.reduce((sum, group) => sum + group.logos.length, 0))
</script>

<Seo
	title="Brand assets - Docs"
	description="Download the Project Wallace logo: horizontal, vertical, mark-only and round, as SVG and PNG, for web and print."
/>

<article>
	<MarkdownContent>
		<Heading element={'h1'}>Brand assets</Heading>

		<p>Writing or talking about Project Wallace? Here is our logo in every layout and color, as SVG and PNG.</p>
	</MarkdownContent>

	<!-- Decorative: the same logos are listed with a description below -->
	<div class="showcase">
		{#each showcase as logo (logo.name)}
			<div class={['preview', logo.surface, { round: logo.group === 'round' }]}>
				<img src={logo.url} alt="" />
			</div>
		{/each}
	</div>

	<MarkdownContent>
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
			<li>There is a small gap between the forward and backward slashes, on all print and screen sizes.</li>
			<li>
				On larger dimensions we give the <code>\</code> (backslash characters) less emphasis by giving them a sort of line-gradient
			</li>
			<li>
				The line gradients are absent on small web images, they are fine lines for large print, thicker lines for small
				print and even thicker for small-ish web images.
			</li>
			<li>We put our brand name beside or underneath the logo mark, if space allows</li>
		</ul>
	</MarkdownContent>

	<section aria-labelledby="filter-title">
		<Heading element="h2" id="filter-title">Filter logos</Heading>
		<div class="filters">
			{#each FILTERS as filter (filter.key)}
				<FilterGroup onchange={update_url}>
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
					{#each group.logos as logo (logo.name)}
						<li>
							<div class={['preview', logo.surface, { small: logo.detail === 'small', round: group.id === 'round' }]}>
								<img src={logo.url} alt="{group.title}: {logo.title}" loading="lazy" />
							</div>
							<div class="details">
								<Heading element="h3">{logo.title}</Heading>
								<div class="downloads">
									{#each logo.downloads as { url, filename, format } (format)}
										<Button element="a" variant="secondary" size="sm" href={url} download={filename}>
											<!-- One wrapper, so the hidden text does not add a flex gap to the button -->
											<span>Download {format}<span class="sr-only">: {group.title}, {logo.title}</span></span>
										</Button>
									{/each}
								</div>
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

	.showcase {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--space-4);

		@media (min-width: 80rem) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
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

		/* The files are square, show them the way avatars are usually cropped */
		&.round img {
			inline-size: min(100%, 7rem);
			block-size: auto;
			aspect-ratio: 1;
			border-radius: 50%;
		}

		&.round.small img {
			inline-size: 3rem;
		}
	}

	.details {
		display: grid;
		grid-template-rows: 1fr auto;
		justify-items: start;
		gap: var(--space-3);
		padding: var(--space-4);
	}

	.downloads {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}
</style>
