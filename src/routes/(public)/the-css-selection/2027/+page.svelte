<script lang="ts">
	import CssSelectionLogo from '#lib/components/CssSelectionLogo.svelte'
	import Container from '#lib/components/Container.svelte'
	import Markdown from '#lib/components/Markdown.svelte'
	import Seo from '#lib/components/Seo.svelte'
	import Heading from '#lib/components/Heading.svelte'
</script>

<Seo title="The CSS Selection - 2027 edition" />

<div class="window frame">
	<Container size="xl">
		<CssSelectionLogo />

		<div class="frame">
			<Markdown>
				<Heading element="h1" size={2}>The CSS Selection 2027</Heading>
				<p>
					We're working on scraping, analyzing and summarizing The CSS Selection, edition 2027. Make sure to check back
					soon!
				</p>
			</Markdown>
		</div>
	</Container>
</div>

<style>
	.window {
		background-image: var(--gradient);
	}

	.frame {
		padding-block: var(--space-16);
	}
</style>
