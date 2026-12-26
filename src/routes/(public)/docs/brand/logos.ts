type Detail = 'large' | 'small' | 'print' | 'print-8cm'
type Color = 'brand' | 'black' | 'white'

export type Logo = {
	title: string
	detail: Detail
	medium: 'web' | 'print'
	size: 'small' | 'large'
	color: Color
	outline: 'yes' | 'no'
	/** The background this logo is made for */
	surface: 'light' | 'dark'
	url: string
	/** Name of the downloaded file */
	filename: string
	format: string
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
		description: 'Just the mark, for avatars, app icons and places that already mention our name.'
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
const COLOR_ORDER: Color[] = ['brand', 'black', 'white']

/**
 * File names describe the logo: `{group}-{style}[-print][-inverse][-8cm][-black|-white].{ext}`
 * - `slashes` has a striped W, any other style has a solid W that stays readable at small sizes
 * - `print` has finer stripes than the web version
 * - `8cm` has fewer, thicker stripes than the regular print version, for prints of about 8 cm
 * - `inverse` and `outline` have an outlined frame instead of a filled one
 * - files without a color have the brand gradient
 */
function get_detail(parts: string[]): Detail {
	if (parts.includes('print')) {
		return parts.includes('8cm') ? 'print-8cm' : 'print'
	}
	return parts.includes('slashes') ? 'large' : 'small'
}

function parse_logo(path: string, url: string) {
	const filename = path.slice(path.lastIndexOf('/') + 1)
	const [name = '', format = ''] = filename.split('.')
	const [group, ...parts] = name.split('-')

	const detail = get_detail(parts)
	const color: Color = parts.includes('black') ? 'black' : parts.includes('white') ? 'white' : 'brand'
	const outline = parts.includes('inverse') || parts.includes('outline')

	const logo: Logo = {
		title: [DETAILS[detail], outline ? 'outline' : '', color].filter(Boolean).join(', '),
		detail,
		medium: detail === 'print' || detail === 'print-8cm' ? 'print' : 'web',
		size: detail === 'small' || detail === 'print-8cm' ? 'small' : 'large',
		color,
		outline: outline ? 'yes' : 'no',
		surface: color === 'black' ? 'light' : 'dark',
		url,
		filename: `project-wallace-${filename}`,
		format: format.toUpperCase()
	}
	const order = DETAIL_ORDER.indexOf(detail) * 10 + Number(outline) * 5 + COLOR_ORDER.indexOf(color)

	return { group, order, logo }
}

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
			{ value: 'brand', label: 'Brand' },
			{ value: 'white', label: 'White' },
			{ value: 'black', label: 'Black' }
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

export function get_logo_groups() {
	const files = import.meta.glob<string>('/src/lib/img/brand/*.svg', {
		// Inlined files would not be downloadable from a stable URL
		query: '?url&no-inline',
		import: 'default',
		eager: true
	})
	const parsed = Object.entries(files).map(([path, url]) => parse_logo(path, url))

	return GROUPS.map((group) => ({
		...group,
		logos: parsed
			.filter((item) => item.group === group.id)
			.toSorted((a, b) => a.order - b.order)
			.map((item) => item.logo)
	})).filter((group) => group.logos.length > 0)
}
