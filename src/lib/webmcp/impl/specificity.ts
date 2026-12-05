import { is_selector, parse_selector_list } from '@projectwallace/css-parser'
import { get_specificity, type Specificity } from '@projectwallace/css-analyzer/selectors'

export function run({ selectors }: { selectors: string }) {
	const result = parse_selector_list(selectors).reduce<{ selector: string; specificity: Specificity }[]>(
		(acc, node) => {
			if (is_selector(node)) {
				acc.push({ selector: node.text, specificity: get_specificity(node) })
			}
			return acc
		},
		[]
	)
	if (result.length === 0) {
		throw new Error('No valid selectors found')
	}
	return result
}
