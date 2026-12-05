import { error } from '@sveltejs/kit'
import { get_post, get_post_list } from '../posts.ts'
import type { PageServerLoadEvent } from './$types'

export function load({ params }: PageServerLoadEvent) {
	const post = get_post(params.slug)

	if (post) {
		const posts = get_post_list()
		const popular = posts
			.filter(({ slug }) => ['css-complexity', 'making-analyze-css-render-6x-faster'].includes(slug))
			.map((post) => ({
				path: post.path,
				title: post.title,
				excerpt: post.excerpt,
				date: post.date
			}))
		return { post, popular }
	}

	error(404, 'Blog post not found')
}
