import type { CssInput } from '../css-input.ts'

/** The linter runs server-side (Stylelint needs Node), so this is just a fetch */
export async function run({ css, url, prettify, preset }: CssInput & { preset?: string }) {
	if (typeof css !== 'string' && typeof url !== 'string') {
		throw new TypeError('Provide either `css` or `url`')
	}
	const response = await fetch('/api/lint-css', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(typeof css === 'string' ? { css, preset } : { url, prettify, preset })
	})
	const data = (await response.json()) as { message?: string; css?: string }
	if (!response.ok) {
		throw new Error(data.message ?? `Linting failed (HTTP ${response.status})`)
	}
	// The linter echoes the full CSS back; agents already have it or don't need it
	delete data.css
	return data
}
