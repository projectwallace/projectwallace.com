import css_features from './css-features.generated.json'
import type { Baseline, CssFeature } from './css-feature.ts'
import type { CssLocation } from '#lib/css-location.ts'
import { EDGE_LAUNCH_DATE } from './group-by-year.ts'

export type UsageCounts = {
	features: number
	count: number
	locations: CssLocation[]
}

export type UsageSummary = {
	widely_available: UsageCounts
	newly_available: UsageCounts
	limited_availability: UsageCounts
}

const bucket_by_baseline = new Map<Baseline, keyof UsageSummary>([
	['high', 'widely_available'],
	['low', 'newly_available'],
	[false, 'limited_availability']
])

/**
 * Buckets Baseline-tracked usages by status, for a top-level "how healthy is
 * this stylesheet" table. `features`/`usages` in each bucket count distinct
 * features vs. total occurrences, respectively.
 */
export function summarize_usages(usages: Map<string, CssLocation[]>): UsageSummary {
	const summary: UsageSummary = {
		widely_available: { features: 0, count: 0, locations: [] },
		newly_available: { features: 0, count: 0, locations: [] },
		limited_availability: { features: 0, count: 0, locations: [] }
	}

	for (const [feature_id, locations] of usages) {
		const feature = (css_features as Record<string, CssFeature>)[feature_id]
		if (!feature) {
			continue
		}
		// Edge's own launch stands in for a real support date on CSS old
		// enough to predate it - not a real "since" date, so drop the row
		// (matches the exclusion in group_by_year and the feature table).
		if (feature.baseline_low_date === EDGE_LAUNCH_DATE) {
			continue
		}

		const bucket_key = bucket_by_baseline.get(feature.baseline) ?? 'limited_availability'
		const bucket = summary[bucket_key]

		bucket.features++
		bucket.count += locations.length
		for (const location of locations) {
			bucket.locations.push(location)
		}
	}

	return summary
}
