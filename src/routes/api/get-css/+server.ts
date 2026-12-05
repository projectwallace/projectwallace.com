export const prerender = false

import { handle_get_css } from '#server/api/get-css.ts'
import type { RequestEvent } from './$types'

export function GET({ request }: RequestEvent) {
	return handle_get_css(request)
}
