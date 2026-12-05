import { basename } from 'node:path'
import { render } from 'svelte/server'
import type { Component } from 'svelte'

type MetricGroup = {
	id: string
	slug: string
	path: string
	title: string
	html: string
	meta: Record<string, string>
}

export function get_groups() {
	const files = import.meta.glob('/content/docs/metric-groups/*.md', { eager: true }) as Record<
		string,
		{ default: { render: () => unknown }; metadata: Record<string, string> }
	>
	return Object.entries(files)
		.map(([filePath, doc]) => {
			const id = basename(filePath, '.md')
			const slug = id.toLowerCase().replaceAll('.', '-')
			const path = `/docs/metrics/${slug}`
			const MdsvexComponent = doc.default as unknown as Component
			const html = render(MdsvexComponent, { props: {} }).body
			const { title, ...meta } = doc.metadata

			return {
				html,
				slug,
				path,
				title,
				meta,
				id
			} as MetricGroup
		})
		.sort((a, b) => parseInt(a.meta.order, 10) - parseInt(b.meta.order, 10))
}
