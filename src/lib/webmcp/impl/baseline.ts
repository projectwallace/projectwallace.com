import { analyze } from '#lib/baseline/calculate.ts'
import { summarize_usages } from '#lib/baseline/summarize-usages.ts'
import css_features from '#lib/baseline/css-features.generated.json'
import type { CssFeature } from '#lib/baseline/css-feature.ts'
import { resolve_css, type CssInput } from '../css-input.ts'

export async function run(args: CssInput) {
	const usages = analyze(await resolve_css(args))
	const summary = summarize_usages(usages)
	const features = css_features as Record<string, CssFeature>

	return {
		summary: Object.fromEntries(
			Object.entries(summary).map(([bucket, { features, count }]) => [bucket, { features, usages: count }])
		),
		features: Array.from(usages, ([id, locations]) => ({
			id,
			name: features[id]?.name ?? id,
			baseline: features[id]?.baseline,
			baseline_low_date: features[id]?.baseline_low_date,
			usages: locations.length
		})).toSorted((a, b) => b.usages - a.usages)
	}
}
