import { diff_css } from '#lib/diff-css.ts'

export function run({ old_css, new_css }: { old_css: string; new_css: string }) {
	return diff_css(old_css, new_css)
}
