import { is_selector, parse_selector_list } from '@projectwallace/css-parser'
import { get_specificity } from '@projectwallace/css-analyzer/selectors'

export function run({ selectors }: { selectors: string }) {
	let result = parse_selector_list(selectors)
		.filter((node) => is_selector(node))
		.map((selector) => ({ selector: selector.text, specificity: get_specificity(selector) }))
	if (result.length === 0) {
		throw new Error('No valid selectors found')
	}
	return result
}
