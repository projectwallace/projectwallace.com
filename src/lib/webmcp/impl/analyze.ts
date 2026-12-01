import { analyze_css } from '#lib/analyze-css.ts'
import { resolve_css, type CssInput } from '../css-input.ts'
import { to_json } from '../serialize.ts'

export async function run(args: CssInput) {
	return to_json(analyze_css(await resolve_css(args)))
}
