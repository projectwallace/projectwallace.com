<script lang="ts">
	type Props = {
		/** Swap fills: green diamond, dark banner */
		inverse?: boolean
		byline?: boolean
	}

	const { inverse = false, byline = true }: Props = $props()
</script>

<figure class={['frame', { inverse }]}>
	<div class="logo" role="img" aria-label="CSS Selection 2027 by Project Wallace">
		<div class="diamond"><span>CSS</span></div>
		<div class="banner">
			<span class="selection">SELECTION</span>
			<span class="year">2027</span>
		</div>
		{#if byline}
			<p class="byline">by Project Wallace</p>
		{/if}
	</div>
</figure>

<style>
	/*
		Lengths in em are logo units: they resolve where used, and everything
		that uses them has the logo's font-size.
	*/
	.frame {
		/* Shapes */
		--point-depth: 16em; /* banner's left point; half its height → 45° sides */
		--banner-shadow: drop-shadow(-0.6em 0 1.2em rgb(0 0 0 / 0.37));

		/*
			Striped green fill. 135deg starts the stripes at the top-left corner,
			so their phase doesn't depend on the width. The banner point's upper
			edge lies at --point-depth / √2 along the gradient line; a light band
			starts there.
		*/
		--stripe-width: 6.5em;
		--stripe-start: calc(var(--point-depth) / sqrt(2));
		--green-fill:
			repeating-linear-gradient(
				135deg,
				var(--teal-500) calc(var(--stripe-start) - var(--stripe-width)) var(--stripe-start),
				transparent 0 calc(var(--stripe-start) + var(--stripe-width))
			),
			linear-gradient(to right, var(--lime-300), var(--teal-500) 66%);

		/* Surfaces */
		--diamond-fill: linear-gradient(-45deg, var(--fg-400), var(--fg-0));
		--diamond-text: var(--bg-0);
		--banner-fill: var(--green-fill);
		--banner-text: var(--black);
		--byline-text: var(--fg-200);

		/* Outlined shapes, used in high contrast mode and print (see below) */
		--outline-width: 0.4em;
		--outline-fill: none;
		--outline-inner-fill: none;

		/* Logo width in em (sum of the .logo grid columns); used to fit the frame */
		--logo-width: 74.25;

		&:where(.inverse) {
			--diamond-fill: var(--green-fill);
			--diamond-text: var(--black);
			--banner-fill: var(--gray-850);
			--banner-text: var(--white);
		}

		/*
			Both drop the fills (print: see style.css), so outline the shapes: the
			shape in the text color with an inner shape (::before/::after) in the
			page color on top. border-image paints them; neither removes it.
		*/
		@media (forced-colors: active), print {
			forced-color-adjust: none;
			print-color-adjust: exact;
			--outline-fill: linear-gradient(CanvasText 0 0);
			--outline-inner-fill: linear-gradient(Canvas 0 0);
			--diamond-fill: none;
			--diamond-text: CanvasText;
			--banner-fill: none;
			--banner-text: CanvasText;
			--banner-shadow: none;
			--byline-text: CanvasText;
		}

		/* Print can be in a dark color-scheme; ink on paper, whatever the theme */
		@media print {
			--outline-fill: linear-gradient(var(--black) 0 0);
			--outline-inner-fill: linear-gradient(var(--white) 0 0);
		}
	}

	/* The frame is the size container: the logo fills its content box */
	.frame {
		margin: 0;
		container-type: inline-size;
		position: relative;
		isolation: isolate;
		user-select: none;
	}

	/*
		Grid in logo units (1em = the logo's font-size), 74.25em × 36em (32em without byline):
			columns 16 | 16 | 2 | max-content | 1fr, with named areas:
				diamond  columns 1–2; its center sits on the banner-start line
				banner   columns 2–5 (subgrid); its point fills column 2
				text     column 4: "SELECTION", "2027" (both ~34.3em wide), byline
				column 5 is the rest (~6em): room on the right
			rows: logo (32em), then the byline (4em). The byline row is implicit,
			so it only exists (and takes up space) when the byline is rendered.
	*/
	.logo {
		font-size: calc(100cqi / var(--logo-width));
		display: grid;
		grid-template-columns:
			[diamond-start] 16em [banner-start] 16em [diamond-end] 2em
			[text-start] max-content [text-end] 1fr [banner-end];
		grid-template-rows: [logo-start] 32em [logo-end];
		grid-auto-rows: 4em;
		font-family: var(--font-display);
		font-weight: var(--font-medium);
		line-height: var(--leading-none);

		/* Trim to cap height and baseline, so boxes match the visible letters */
		& span,
		.byline {
			text-box: trim-both cap alphabetic;
		}
	}

	.diamond {
		grid-row: logo;
		grid-column: diamond;
		background: var(--diamond-fill);
		color: var(--diamond-text);
		clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);
		border-image-source: var(--outline-fill);
		border-image-slice: 0 fill;
		container-type: inline-size;
		position: relative;
		/*
			The part the banner doesn't cover is the strip between x+y=16em and
			x+y=32em, centered on (12em, 12em): the center of this 75% × 75% cell.
		*/
		display: grid;
		grid-template-rows: 75%;
		grid-template-columns: 75%;

		/* Inner outline shape */
		&::before {
			content: '';
			position: absolute;
			inset: calc(var(--outline-width) * sqrt(2));
			z-index: -1;
			clip-path: inherit;
			border-image-source: var(--outline-inner-fill);
			border-image-slice: 0 fill;
		}

		& span {
			place-self: center;
			rotate: -45deg;
			/*
				Strip is 22.6em × 11.3em. Teko 500: cap height 0.631, "CSS" 1.209 wide.
				14em → 8.8em × 16.9em, ~1.2em clear of the banner (max ~17.9em).
			*/
			font-size: 43.75cqi; /* 14em of the 32em diamond */
		}
	}

	/*
		clip-path would also clip the shadow, so the shape and fill live on
		::before and the element itself casts the shadow.
	*/
	.banner {
		grid-row: logo;
		grid-column: banner;
		display: grid;
		grid-template-columns: subgrid;
		align-content: center;
		row-gap: 2.2em;
		position: relative;
		color: var(--banner-text);
		filter: var(--banner-shadow);

		&::before {
			content: '';
			position: absolute;
			inset: 0;
			z-index: -1;
			background: var(--banner-fill);
			clip-path: polygon(var(--point-depth) 0, 100% 0, 100% 100%, var(--point-depth) 100%, 0 50%);
			border-image-source: var(--outline-fill);
			border-image-slice: 0 fill;
		}

		/* Inner outline shape: w inwards on every side; for 45° sides that's w·√2 */
		&::after {
			--w: var(--outline-width);
			--x: calc(var(--point-depth) - var(--w) + var(--w) * sqrt(2));
			content: '';
			position: absolute;
			inset: 0;
			z-index: -1;
			clip-path: polygon(
				var(--x) var(--w),
				calc(100% - var(--w)) var(--w),
				calc(100% - var(--w)) calc(100% - var(--w)),
				var(--x) calc(100% - var(--w)),
				calc(var(--w) * sqrt(2)) 50%
			);
			border-image-source: var(--outline-inner-fill);
			border-image-slice: 0 fill;
		}

		& span {
			grid-column: text; /* line names carry into the subgrid */
			justify-self: center;
		}
	}

	.selection {
		font-size: 9.375em; /* same width as "2027" */
		letter-spacing: var(--tracking-wider);
		margin-inline-end: calc(-1 * var(--tracking-wider)); /* cancel trailing letter-spacing */
	}

	.year {
		font-size: 23em;
	}

	/* End of the text column, so it lines up with the end of "2027" */
	.byline {
		grid-row: logo-end; /* the implicit row below the logo */
		grid-column: text;
		place-self: end;
		margin: 0;
		font-family: var(--font-body);
		font-size: 2.5em;
		color: var(--byline-text);
	}
</style>
