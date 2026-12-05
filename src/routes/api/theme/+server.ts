export const prerender = false

import { handle_theme } from '#server/api/theme.ts'
import type { RequestEvent } from './$types'

export function POST({ request }: RequestEvent) {
	return handle_theme(request)
}
