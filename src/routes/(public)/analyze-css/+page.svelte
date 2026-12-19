<script lang="ts">
	import Analysis from '#lib/components/stats/Analysis.svelte'
	import Report from '#lib/components/stats/Report.svelte'
	import { analyze_css } from '#lib/analyze-css.ts'
	import Container from '#lib/components/Container.svelte'
	import Markdown from '#lib/components/Markdown.svelte'
	import Form from '#lib/components/css-form/Form.svelte'
	import Heading from '#lib/components/Heading.svelte'
	import Empty from '#lib/components/Empty.svelte'
	import Button from '#lib/components/Button.svelte'
	import Seo from '#lib/components/Seo.svelte'
	import Hero from '#lib/components/Hero.svelte'
	import { get_css_state } from '#lib/css-state.svelte.ts'
	// @ts-expect-error No type definitions for importing images
	import Image from './og-image.png?w=1200'

	const json_ld = JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'WebApplication',
		name: 'Project Wallace CSS Analyzer',
		alternateName: ['CSS Stats', 'CSS Statistics'],
		url: 'https://www.projectwallace.com/analyze-css',
		applicationCategory: 'DeveloperApplication',
		operatingSystem: 'Any',
		offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
	})

	let css_state = get_css_state()
	let status: 'idle' | 'done' | 'error' = $state(css_state.origins.length > 0 ? 'done' : 'idle')
	let error: Error | undefined = $state(undefined)

	function on_error(original_error: Error) {
		error = original_error
		status = 'error'
	}

	function on_success() {
		status = 'done'
		error = undefined
	}

	function on_render_error(error: any) {
		status = 'error'
		console.error(error)
	}
</script>

<Seo
	title="Online CSS Analyzer & Stats"
	description="Get CSS stats for any website. Enter a URL or paste your CSS to see statistics on file size, selectors, specificity, colors, fonts and units instantly."
	image={Image}
/>

<svelte:head>
	{@html `<${'script'} type="application/ld+json">${json_ld}</${'script'}>`}
</svelte:head>

<Hero>
	<Form {on_success} {on_error} title="Analyze CSS" />
</Hero>

{#if status === 'done' && css_state.origins.length === 0}
	<Container>
		<Empty data-testid="no-css-found">It seems that this source contains no CSS.</Empty>
	</Container>
{:else if status === 'done'}
	<svelte:boundary onerror={on_render_error}>
		<Analysis analyze={analyze_css} origins={css_state.origins} prettify_css_before_analyze={css_state.should_prettify}>
			{#snippet children({ analysis })}
				<Report result={analysis} />
			{/snippet}
		</Analysis>
	</svelte:boundary>
{:else if status === 'error'}
	<Container>
		<div class="error">
			{#await import('./Error.svelte') then Err}
				<Err.default {error} />
			{/await}
		</div>
	</Container>
{:else}
	<Container size="xl">
		<aside>
			<Heading element="h2" size={4}>🎨 Looking for design tokens?</Heading>
			<p>
				We have a separate tool for that! Our Design Tokens analyzer will help you find all your colors, font-sizes, and
				other design tokens in your CSS.
			</p>
			<Button element="a" href="/design-tokens" variant="secondary" size="md">Go to Design Tokens</Button>
		</aside>
	</Container>
{/if}

<div class="content">
	<Container size="md">
		<Markdown>
			<p>
				This CSS stats analyzer will show you everything you want to know about your code and a whole lot more. Think
				Source Lines of Code, selector complexity and specificity or which CSS units are used the most. Anyone who
				audits CSS can't do without these metrics. Here are some of the questions this analyzer will answer:
			</p>
			<ul>
				<li>How many Source Lines of Code is my CSS?</li>
				<li>What is the average Rule size of my CSS?</li>
				<li>How many selectors are there in my largest Rule?</li>
				<li>What is the highest or most common selector specificity in my CSS?</li>
				<li>How high is my total selector complexity?</li>
				<li>Which CSS units are used?</li>
				<li>How many @media query are used?</li>
			</ul>
		</Markdown>
	</Container>
</div>

<style>
	aside {
		border-width: var(--border-width-md);
		border-style: var(--border-style-solid);
		border-color: var(--teal-500);
		padding: var(--space-12);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-4);
		margin-block: var(--space-4);
	}

	.content {
		margin-block: var(--space-16);
	}

	.error {
		padding-block: var(--space-4);
		padding-inline: var(--space-2);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-8);
		margin-block: var(--space-16);
	}
</style>
