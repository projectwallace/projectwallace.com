import { format } from '@projectwallace/format-css'
import { get_css } from '#lib/get-css.ts'

export type CssInput = { css?: string; url?: string; prettify?: boolean }

/** Shared schema fragment for tools that take CSS or a URL to fetch CSS from */
export const css_input_properties = {
	css: { type: 'string', description: 'Raw CSS to process. Provide either `css` or `url`.' },
	url: {
		type: 'string',
		description:
			'Public URL of a web page. Its CSS (link, style and inline) is fetched and combined. Provide either `css` or `url`.'
	},
	prettify: { type: 'boolean', description: 'Format the CSS before processing. Defaults to false.' }
} as const

export async function resolve_css({ css, url, prettify }: CssInput): Promise<string> {
	if (typeof css !== 'string' && typeof url !== 'string') {
		throw new TypeError('Provide either `css` or `url`')
	}

	if (typeof css !== 'string') {
		const origins = await get_css(encodeURIComponent(url!))
		css = origins.map((origin) => origin.css).join('\n')
	}

	return prettify ? format(css) : css
}
