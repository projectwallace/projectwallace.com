import { analyze } from '#lib/components/custom-property-inspector/analyze-custom-properties.ts'
import { resolve_css, type CssInput } from '../css-input.ts'

type Filter = 'all' | 'unused' | 'undeclared' | 'undeclared_with_fallback'

type Args = CssInput & { filter?: Filter; search?: string }

export async function run({ filter = 'all', search, ...input }: Args) {
	const result = analyze(await resolve_css(input))
	const query = search?.toLowerCase().trim() ?? ''

	// Mirrors the inspector's search: a leading `!` excludes matches
	function matches(name: string) {
		if (query === '' || query === '!') {
			return true
		}
		const lower = name.toLowerCase()
		return query.startsWith('!') ? !lower.includes(query.slice(1)) : lower.includes(query)
	}

	const sets = {
		unused: result.unused,
		undeclared: result.undeclared,
		undeclared_with_fallback: result.undeclared_with_fallback
	}
	function names(set: Set<string>) {
		return Array.from(set).filter((name) => matches(name))
	}

	if (filter !== 'all') {
		return { [filter]: names(sets[filter]) }
	}

	return {
		total: Array.from(result.all.keys()).filter((name) => matches(name)).length,
		unused: names(sets.unused),
		undeclared: names(sets.undeclared),
		undeclared_with_fallback: names(sets.undeclared_with_fallback),
		occurrences: Object.fromEntries(
			Array.from(result.all)
				.filter(([name]) => matches(name))
				.map(([name, locations]) => [name, locations.length])
		)
	}
}
