import { is_selector, parse_selector_list } from '@projectwallace/css-parser'
import { get_specificity } from '@projectwallace/css-analyzer/selectors'

export function run({ selectors }: { selectors: string }) {
	let ast = parse_selector_list(selectors)
	let result: { selector: string; specificity: ReturnType<typeof get_specificity> }[] = []
	for (let selector of ast) {
		if (is_selector(selector)) {
			result.push({ selector: selector.text, specificity: get_specificity(selector) })
		}
	}
	if (result.length === 0) {
		throw new Error('No valid selectors found')
	}
	return result
}
