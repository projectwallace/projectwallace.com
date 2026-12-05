import { error } from '@sveltejs/kit'
import { get_recipe } from '../recipes.ts'
import type { PageServerLoadEvent } from './$types'

export function load({ params }: PageServerLoadEvent) {
	const page = get_recipe(params.slug)

	if (page === undefined) {
		error(404, 'Recipe not found')
	}

	return page
}
