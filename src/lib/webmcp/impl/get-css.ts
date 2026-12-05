import { get_css } from '#lib/get-css.ts'

export async function run({ url }: { url: string }) {
	const origins = await get_css(encodeURIComponent(url))
	return origins.map((origin) => ({
		type: origin.type,
		href: 'href' in origin ? origin.href : undefined,
		bytes: origin.css.length,
		css: origin.css
	}))
}
