<script lang="ts">
	import logo from '#lib/img/brand/logo-gradient-on-light.svg?raw'
</script>

<a class="logo" href="/" aria-label="Project Wallace">
	<span class="image" aria-hidden="true">{@html logo}</span>
	<!-- Only visible in the naked theme, because that hides the aria-hidden image and reverts all our styles -->
	<span class="text">Project Wallace</span>
</a>

<style>
	.logo {
		flex-shrink: 0;
		align-self: center;
		padding-block: var(--space-2);
		padding-inline: var(--space-1);
		color: var(--fg-200);

		@media (min-width: 44rem) {
			padding-block: var(--space-1);
			padding-inline: var(--space-4);
		}

		&:hover {
			color: var(--fg-100);
		}
	}

	.image {
		display: block;
		block-size: 1.5rem;
		/* The mark is the square at the start of the logo, so this crops off the wordmark */
		aspect-ratio: 1;
		overflow: hidden;

		@media (min-width: 44rem) {
			block-size: 2rem;
			aspect-ratio: auto;
		}

		& :global(svg) {
			display: block;
			block-size: 100%;
			inline-size: auto;
			max-inline-size: none;
		}

		/* The W has the same color as the dark nav background, so it looks cut out in dark mode */
		& :global(path:nth-of-type(2)) {
			fill: var(--gray-850);
		}

		/* The wordmark */
		& :global(path:nth-of-type(3)) {
			fill: currentColor;
		}
	}

	.text {
		display: none;
	}
</style>
