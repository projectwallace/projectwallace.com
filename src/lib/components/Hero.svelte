<script lang="ts">
	import type { Snippet } from 'svelte'
	import Container from '#lib/components/Container.svelte'

	interface Props {
		children?: Snippet
		title?: string
	}

	let { children, title }: Props = $props()
</script>

<header class="hero">
	<Container size="xl">
		{#if title}
			<div class="title">
				<h1 class="font-heading">{title}</h1>
			</div>
		{/if}
		{@render children?.()}
	</Container>
</header>

<style>
	.hero {
		padding-block-start: var(--space-8);
		padding-block-end: var(--space-6);
		border-block-end-width: var(--space-px);
		border-block-end-style: var(--border-style-solid);
		border-block-end-color: var(--bg-300);
		margin-block-end: var(--space-8);
		background-image: var(--gradient);

		@media (min-height: 33rem) {
			padding-block-start: var(--space-16);
			padding-block-end: var(--space-12);
		}
	}

	.title {
		font-size: var(--size-4xl);

		@media (min-width: 66rem) {
			font-size: var(--size-5xl);
		}

		& + :global(*:not([hidden])) {
			margin-block-start: var(--space-6);
		}
	}
</style>
