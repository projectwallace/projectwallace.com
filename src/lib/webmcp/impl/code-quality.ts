import { calculate } from '@projectwallace/css-code-quality/core'
import { analyze_code_quality } from '#lib/analyze-css.ts'
import { resolve_css, type CssInput } from '../css-input.ts'
import { to_json } from '../serialize.ts'

export async function run(args: CssInput) {
	return to_json(calculate(analyze_code_quality(await resolve_css(args))))
}
