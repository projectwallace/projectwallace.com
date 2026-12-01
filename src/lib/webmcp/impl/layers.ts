import { layer_tree } from '@projectwallace/css-layer-tree'
import { resolve_css, type CssInput } from '../css-input.ts'
import { to_json } from '../serialize.ts'

export async function run(args: CssInput) {
	return to_json(layer_tree(await resolve_css(args)))
}
