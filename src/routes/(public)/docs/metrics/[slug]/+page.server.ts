import { error } from '@sveltejs/kit'
import { get_metric } from '../metrics.ts'
import type { PageServerLoadEvent } from './$types'

export function load({ params }: PageServerLoadEvent) {
	const page = get_metric(params.slug)

	if (page === undefined) {
		error(404, 'Metric not found')
	}

	return page
}
