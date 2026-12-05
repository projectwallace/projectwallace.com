import { analysis_to_tokens } from '@projectwallace/css-design-tokens'
import { analyze_tokens } from '#lib/analyze-css.ts'
import { resolve_css, type CssInput } from '../css-input.ts'
import { to_json } from '../serialize.ts'

export async function run(args: CssInput) {
	return to_json(analysis_to_tokens(analyze_tokens(await resolve_css(args))))
}
