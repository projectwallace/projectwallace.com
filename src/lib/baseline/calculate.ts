import { parse, traverse, type AnyNode, type CSSNode } from '@projectwallace/css-parser'
import type { CssLocation } from '#lib/css-location.ts'
import compat_keys from './compat-keys.generated.json'
import { match_node } from './match-node.ts'

function to_loc(node: CSSNode): CssLocation {
	return {
		line: node.line,
		column: node.column,
		offset: node.start,
		length: node.length
	}
}

/**
 * Every occurrence of a Baseline-tracked feature in the CSS, keyed by web-features id.
 * The locations themselves are kept so a DevTools-style panel can jump to each occurrence.
 */
export function analyze(css: string): Map<string, CssLocation[]> {
	const ast = parse(css, {
		parse_atrule_preludes: false,
		parse_selectors: true,
		parse_values: true
	})
	const usages = new Map<string, CssLocation[]>()
	const ancestors: AnyNode[] = []

	traverse(ast, {
		enter(node) {
			const parent = ancestors.at(-1)
			for (const compat_key of match_node(node, parent)) {
				const feature_id = (compat_keys as Record<string, string>)[compat_key]
				if (!feature_id) {
					continue
				}

				const loc = to_loc(node)
				const locations = usages.get(feature_id)
				if (locations) {
					locations.push(loc)
				} else {
					usages.set(feature_id, [loc])
				}
			}
			ancestors.push(node)
		},
		leave() {
			ancestors.pop()
		}
	})

	return usages
}
