export const prerender = false

import { handle_lint_css } from '#server/api/lint-css.ts'
import type { RequestEvent } from './$types'

export function POST({ request }: RequestEvent) {
	return handle_lint_css(request)
}
