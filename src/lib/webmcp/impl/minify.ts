import { minify } from '@projectwallace/format-css'

export function run({ css }: { css: string }) {
	const result = minify(css)
	return { css: result, bytes_before: css.length, bytes_after: result.length }
}
