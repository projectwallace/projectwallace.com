import { format } from '@projectwallace/format-css'

export function run({ css, indent_size }: { css: string; indent_size?: number }) {
	// Same as the /prettify-css page: tabs by default, spaces when an indent size is given
	const result = format(css, { tab_size: indent_size ? Math.max(indent_size, 1) : undefined })
	return { css: result, bytes_before: css.length, bytes_after: result.length }
}
