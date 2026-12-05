import { get_post_list } from '../blog/posts.ts'
import { get_metric_list } from '../docs/metrics/metrics.ts'
import { get_recipe_list } from '../docs/recipes/recipes.ts'
import { SITE_ORIGIN } from '#lib/site.ts'

export const prerender = true

const NOINDEX_PAGES: Set<string> = new Set([])

function get_system_pages() {
	const files = Object.keys(import.meta.glob(['../**/+page.svelte', '../**/+error.svelte', '../**/+layout.svelte']))

	return files
		.map((route) =>
			route
				.replace('../', '/')
				.replace('/+page.svelte', '')
				.replace('/+layout.svelte', '')
				.replace('/+error.svelte', '')
		)
		.filter((route) => {
			if (route.includes('[')) {
				return false
			} // urls with placeholders
			if (route.includes('/_')) {
				return false
			} // private routes, _error, or _layout
			return true
		})
}

export function GET() {
	const systemPages = get_system_pages()
	const posts = get_post_list().map((post) => post.path)
	const docs = get_metric_list()
		.map((p) => p.path)
		.concat(get_recipe_list().map((p) => p.path))

	const allUrls = ['/']
		.concat(systemPages, posts, docs)
		.filter(Boolean)
		.filter((path, index, array) => {
			return array.indexOf(path) === index
		})
		.filter((path) => !NOINDEX_PAGES.has(path))
	const body = allUrls.map((path) => SITE_ORIGIN + path).join(`\n`)

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain'
		}
	})
}
