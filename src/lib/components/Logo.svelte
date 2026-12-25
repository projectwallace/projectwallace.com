<script lang="ts">
	import mark from '#lib/img/logo-mark.svg?raw'
</script>

<a class="logo" href="/" aria-label="Project Wallace">
	<span class="mark" aria-hidden="true">{@html mark}</span>
	<!-- Hidden on small screens, but the naked theme always shows it because it hides the aria-hidden mark -->
	<span class="text">Project Wallace</span>
</a>

<style>
	.logo {
		--mark-size: 1.1rem;
		--text-size: 1.33rem;
		display: flex;
		flex-shrink: 0;
		gap: var(--space-2);
		align-items: center;
		align-self: center;
		padding-block: var(--space-2);
		padding-inline: var(--space-1);
		color: var(--fg-200);

		@media (min-width: 44rem) {
			/* Two lines of capitals are 1.43 × the font size tall; the mark is 80% of that */
			--mark-size: calc(var(--text-size) * 1.43 * 0.8);
			padding-block: var(--space-1);
			padding-inline: var(--space-4);
		}

		&:hover {
			color: var(--fg-100);
		}
	}

	.mark {
		block-size: var(--mark-size);

		& :global(svg) {
			display: block;
			block-size: 100%;
			inline-size: auto;
		}
	}

	.text {
		display: none;
		/* Puts each word on its own line */
		inline-size: min-content;
		font-family: var(--font-display);
		font-size: var(--text-size);
		font-weight: var(--font-medium);
		line-height: 0.8;
		text-transform: uppercase;
		text-box-trim: trim-both;
		text-box-edge: cap alphabetic;

		@media (min-width: 44rem) {
			display: block;
		}
	}
</style>
