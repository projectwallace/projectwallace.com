type Detail = 'large' | 'small' | 'print' | 'print-8cm'
type Color = 'gradient' | 'teal' | 'black' | 'white'

type Download = {
	url: string
	/** Name of the downloaded file */
	filename: string
	format: string
}

export type Logo = {
	/** File name without extension */
	name: string
	title: string
	detail: Detail
	medium: 'web' | 'print'
	size: 'small' | 'large'
	color: Color
	outline: 'yes' | 'no'
	/** The background this logo is made for, `any` if it brings its own */
	background: 'light' | 'dark' | 'any'
	/** The background to preview this logo on */
	surface: 'light' | 'dark'
	/** URL of the SVG */
	url: string
	downloads: Download[]
}

const GROUPS = [
	{
		id: 'logo',
		title: 'Horizontal logo',
		description: 'The mark with our name next to it. Use this one if you have the space for it.'
	},
	{
		id: 'vertical',
		title: 'Vertical logo',
		description: 'The mark with our name below it. Works best in square or narrow spaces.'
	},
	{
		id: 'mark',
		title: 'Mark only',
		description: 'Just the mark, for app icons and places that already mention our name.'
	},
	{
		id: 'round',
		title: 'Round',
		description:
			'The W on a solid background, for avatars. The files are square with enough space around the W, so that they can be cropped to a circle.'
	},
	{
		id: 'w',
		title: 'W only',
		description: 'The W without its frame, for the tightest spaces.'
	}
]

const DETAILS: Record<Detail, string> = {
	large: 'Web, large',
	small: 'Web, small',
	print: 'Print',
	'print-8cm': 'Print, 8 cm'
}

const DETAIL_ORDER: Detail[] = ['large', 'small', 'print', 'print-8cm']
const COLOR_ORDER: Color[] = ['gradient', 'teal', 'black', 'white']

/**
 * File names describe the logo: `{group}-{style}[-print][-inverse][-8cm][-{color}][-on-light].{ext}`
 * - `slashes` has a striped W, any other style has a solid W that stays readable at small sizes
 * - `print` has finer stripes than the web version
 * - `8cm` has fewer, thicker stripes than the regular print version, for prints of about 8 cm
 * - `outline`, and `inverse` combined with `slashes`, have an outlined frame instead of a filled one
 * - `inverse` without `slashes` swaps the colors of the W and the frame. For `round` it always does that.
 * - `on-light` is made for light backgrounds
 * - `round` calls its colors `color` (teal), `dark` (white W on black) and `light` (black W on white)
 * - files without a color are teal if they have a filled frame and a solid W, all others have the brand gradient
 */
function get_detail(parts: string[]): Detail {
	if (parts.includes('print')) {
		return parts.includes('8cm') ? 'print-8cm' : 'print'
	}
	return parts.includes('slashes') ? 'large' : 'small'
}

function get_color(parts: string[]): Color {
	if (parts.includes('black')) {
		return 'black'
	}
	if (parts.includes('white')) {
		return 'white'
	}
	if (parts.includes('teal') || parts.includes('color')) {
		return 'teal'
	}
	const has_gradient = ['gradient', 'slashes', 'outline', 'solid'].some((part) => parts.includes(part))
	return has_gradient ? 'gradient' : 'teal'
}

function parse_logo(name: string, url: string, downloads: Download[]) {
	const [group, ...parts] = name.split('-')
	const is_round = group === 'round'
	const is_inverse = parts.includes('inverse')
	const on_light = name.endsWith('-on-light')

	const detail = get_detail(parts)
	const outline = parts.includes('outline') || (!is_round && is_inverse && parts.includes('slashes'))
	let color = get_color(parts)
	let surface: Logo['surface'] = color === 'black' || on_light ? 'light' : 'dark'

	if (is_round) {
		const has_dark_fill = is_inverse || parts.includes('dark')
		// Preview on the opposite background, otherwise the edge of the circle is invisible
		surface = has_dark_fill ? 'light' : 'dark'
		if (parts.includes('dark')) {
			color = 'white'
		}
		if (parts.includes('light')) {
			color = 'black'
		}
	}

	const variant = outline ? 'outline' : is_inverse ? 'inverse' : ''
	const logo: Logo = {
		name,
		title: [DETAILS[detail], variant, color, on_light ? 'on light' : ''].filter(Boolean).join(', '),
		detail,
		medium: detail === 'print' || detail === 'print-8cm' ? 'print' : 'web',
		size: detail === 'small' || detail === 'print-8cm' ? 'small' : 'large',
		color,
		outline: outline ? 'yes' : 'no',
		background: is_round ? 'any' : surface,
		surface,
		url,
		downloads
	}
	const order =
		DETAIL_ORDER.indexOf(detail) * 100 +
		['', 'inverse', 'outline'].indexOf(variant) * 10 +
		COLOR_ORDER.indexOf(color) * 2 +
		Number(on_light)

	return { group, order, logo }
}

export const SHOW_ALL = 'all'

export const FILTERS = [
	{
		key: 'medium',
		title: 'Medium',
		options: [
			{ value: 'web', label: 'Web' },
			{ value: 'print', label: 'Print' }
		]
	},
	{
		key: 'size',
		title: 'Size',
		options: [
			{ value: 'small', label: 'Small' },
			{ value: 'large', label: 'Large' }
		]
	},
	{
		key: 'color',
		title: 'Color',
		options: [
			{ value: 'gradient', label: 'Gradient' },
			{ value: 'teal', label: 'Teal' },
			{ value: 'white', label: 'White' },
			{ value: 'black', label: 'Black' }
		]
	},
	{
		key: 'background',
		title: 'Background',
		options: [
			{ value: 'light', label: 'Light' },
			{ value: 'dark', label: 'Dark' }
		]
	},
	{
		key: 'outline',
		title: 'Outline',
		options: [
			{ value: 'yes', label: 'Yes' },
			{ value: 'no', label: 'No' }
		]
	}
] as const

export type FilterKey = (typeof FILTERS)[number]['key']
export type Selected = Record<FilterKey, string>

/** Read the selected filters from the URL, ignoring values that do not exist */
export function parse_filters(params: Pick<URLSearchParams, 'get'>): Selected {
	const selected: Selected = {
		medium: SHOW_ALL,
		size: SHOW_ALL,
		color: SHOW_ALL,
		background: SHOW_ALL,
		outline: SHOW_ALL
	}
	for (const { key, options } of FILTERS) {
		const value = params.get(key)
		if (value !== null && options.some((option) => option.value === value)) {
			selected[key] = value
		}
	}
	return selected
}

/** Only active filters end up in the URL, all other params and the hash are left alone */
export function with_filters(url: string, selected: Selected) {
	const result = new URL(url)
	for (const { key } of FILTERS) {
		if (selected[key] === SHOW_ALL) {
			result.searchParams.delete(key)
		} else {
			result.searchParams.set(key, selected[key])
		}
	}
	return result
}

export function matches_filters(logo: Logo, selected: Selected) {
	return FILTERS.every(({ key }) => {
		return selected[key] === SHOW_ALL || logo[key] === 'any' || logo[key] === selected[key]
	})
}

export function get_logo_groups() {
	const files = import.meta.glob<string>('/src/lib/img/brand/*.{svg,png}', {
		// Inlined files would not be downloadable from a stable URL
		query: '?url&no-inline',
		import: 'default',
		eager: true
	})
	const parsed = Object.entries(files)
		.filter(([path]) => path.endsWith('.svg'))
		.map(([path, url]) => {
			const name = path.slice(path.lastIndexOf('/') + 1, -'.svg'.length)
			const downloads = [{ url, filename: `project-wallace-${name}.svg`, format: 'SVG' }]
			const png_url = files[path.replace(/\.svg$/, '.png')]
			if (png_url) {
				downloads.push({ url: png_url, filename: `project-wallace-${name}.png`, format: 'PNG' })
			}
			return parse_logo(name, url, downloads)
		})

	return GROUPS.map((group) => ({
		...group,
		logos: parsed
			.filter((item) => item.group === group.id)
			.toSorted((a, b) => a.order - b.order)
			.map((item) => item.logo)
	})).filter((group) => group.logos.length > 0)
}
