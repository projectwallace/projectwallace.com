import { parse } from '@projectwallace/css-parser'

type Args = {
	css: string
	parse_atrule_preludes?: boolean
	parse_selectors?: boolean
	parse_values?: boolean
}

export function run({ css, parse_atrule_preludes = true, parse_selectors = true, parse_values = true }: Args) {
	let ast = parse(css, { parse_atrule_preludes, parse_selectors, parse_values })
	// Same serialization as the "copy" button on /ast-explorer
	return ast.clone({ locations: false })
}
