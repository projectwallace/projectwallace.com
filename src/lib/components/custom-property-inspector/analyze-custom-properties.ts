import {
	parse,
	walk,
	type CSSNode,
	is_atrule,
	is_function,
	is_identifier,
	is_declaration,
	is_custom
} from '@projectwallace/css-parser'
import type { CssLocation } from '#lib/css-location.ts'

function to_loc(node: CSSNode): CssLocation {
	return {
		line: node.line,
		column: node.column,
		offset: node.start,
		length: node.length
	}
}

export function analyze(css: string) {
	const ast = parse(css, {
		parse_selectors: false
	})
	const declared = new Set<string>()
	const used = new Set<string>()
	const with_fallback = new Set<string>()
	const all = new Map<string, CssLocation[]>()

	function add(name: string, node: CSSNode) {
		const loc = to_loc(node)
		const locs = all.get(name)
		if (locs) {
			locs.push(loc)
		} else {
			all.set(name, [loc])
		}
	}

	walk(ast, (node) => {
		if (is_declaration(node)) {
			if (is_custom(node.property)) {
				declared.add(node.property)
				add(node.property, node)
			}
		} else if (is_function(node) && node.name === 'var') {
			const name_node = node.first_child
			if (name_node && is_identifier(name_node) && is_custom(name_node.name)) {
				const name = name_node.name
				used.add(name)
				add(name, node)

				// a fallback that is not itself a var() makes the property safe to be undeclared
				const fallback = name_node.next_sibling
				if (fallback && !(is_function(fallback) && fallback.name === 'var')) {
					with_fallback.add(name)
				}
			}
		} else if (is_atrule(node) && node.name === 'property' && node.has_prelude) {
			declared.add(node.prelude.text)
			add(node.prelude.text, node)
		}
	})

	const unused = declared.difference(used)
	const all_undeclared = used.difference(declared)

	return {
		all,
		unused,
		undeclared: all_undeclared.difference(with_fallback),
		undeclared_with_fallback: all_undeclared.intersection(with_fallback)
	}
}
