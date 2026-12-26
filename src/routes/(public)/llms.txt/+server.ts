import { get_post_list } from '../blog/posts.ts'
import { get_metric_list } from '../docs/metrics/metrics.ts'
import { get_recipe_list } from '../docs/recipes/recipes.ts'
import { tools } from '#lib/webmcp/tools.ts'
import { SITE_ORIGIN } from '#lib/site.ts'

export const prerender = true

const LATEST_POSTS = 10

type Link = { title: string; url: string; description?: string }

const ANALYSIS_TOOLS: Link[] = [
	{
		title: 'CSS Analyzer',
		url: '/analyze-css',
		description: "Analyze your website's CSS: complexity, specificity, performance, design tokens and much more."
	},
	{
		title: 'CSS Linter',
		url: '/lint-css',
		description: 'Lint CSS for bugs, complexity, design token drift and performance issues using 60+ rules.'
	},
	{
		title: 'CSS Design Tokens',
		url: '/design-tokens',
		description: 'Extract all design tokens from a page using its CSS.'
	},
	{
		title: 'CSS Code Quality Calculator',
		url: '/css-code-quality',
		description: 'Tells you exactly which areas of your CSS should be improved.'
	},
	{
		title: 'CSS Layers Visualizer',
		url: '/css-layers-visualizer',
		description: 'See how your Cascade Layers are composed.'
	},
	{
		title: 'CSS Custom Property inspector',
		url: '/custom-property-inspector',
		description: 'Detect potential bugs or find opportunities to lower your total CSS footprint.'
	},
	{
		title: 'CSS Scraper',
		url: '/get-css',
		description: 'Online CSS scraper that also shows all the types of CSS and their origins.'
	}
]

const ONE_OFF_TOOLS: Link[] = [
	{
		title: 'CSS Specificity Calculator',
		url: '/specificity-calculator',
		description: 'Calculate the specificity of selectors, including :where(), :has(), :is() and friends.'
	},
	{
		title: 'CSS Selector Complexity Calculator',
		url: '/selector-complexity',
		description: 'Calculate the complexity of selectors, including :where(), :has(), :is() and friends.'
	},
	{ title: 'CSS Prettifier', url: '/prettify-css', description: 'Convert minified CSS into readable CSS.' },
	{ title: 'CSS Minifier', url: '/minify-css', description: 'Minify your CSS online.' },
	{
		title: 'CSS Diff viewer',
		url: '/css-diff',
		description: 'Compare two CSS files and see the line-by-line differences.'
	},
	{
		title: 'CSS Coverage inspector',
		url: '/css-coverage',
		description: 'View CSS coverage with prettified CSS, highlighting of uncovered lines, combining multiple files.'
	},
	{
		title: 'CSS AST Explorer',
		url: '/ast-explorer',
		description: 'Explore the AST of your CSS using @projectwallace/css-parser.'
	},
	{
		title: 'CSS Baseline overview',
		url: '/baseline-overview',
		description: 'See the composition of your CSS based on Baseline features.'
	}
]

function section(heading: string, links: Link[]) {
	const items = links.map(({ title, url, description }) => {
		const href = url.startsWith('http') ? url : SITE_ORIGIN + url
		return `- [${title}](${href})${description ? `: ${description}` : ''}`
	})
	return `## ${heading}\n\n${items.join('\n')}`
}

function one_line(text: string) {
	return text.replaceAll(/\s+/g, ' ').trim()
}

export function GET() {
	const metric_count = get_metric_list().length
	const recipes: Link[] = get_recipe_list().map((recipe) => ({ title: recipe.title, url: recipe.path }))
	const posts: Link[] = get_post_list()
		.slice(0, LATEST_POSTS)
		.map((post) => ({ title: post.title, url: post.path, description: one_line(post.excerpt) }))

	const body = [
		'# Project Wallace',
		'> Free online CSS tools and documentation: analyze, lint, format and diff CSS, extract design tokens and track CSS complexity. No account needed, no personal data collected.',
		`Analyzer, linter, design tokens, code quality and scraper pages accept \`?url=<page URL>\` (and \`&prettify=0\` or \`&prettify=1\`) to run on a live site, e.g. ${SITE_ORIGIN}/analyze-css?url=https://example.com\n\nIn a WebMCP-capable browser the site also registers its tools as WebMCP tools: ${tools.map((tool) => tool.name).join(', ')}.`,
		section('Website CSS analysis', ANALYSIS_TOOLS),
		section('One-off CSS tools', ONE_OFF_TOOLS),
		section('Docs', [
			{
				title: 'Docs',
				url: '/docs',
				description: 'Everything about the metrics and features of the Project Wallace tools.'
			},
			{
				title: 'Metrics reference',
				url: '/docs/metrics',
				description: `Definitions of all ${metric_count} metrics the CSS analyzer reports.`
			},
			...recipes,
			{
				title: 'CSS Scraper docs',
				url: '/docs/css-scraper',
				description: 'How the scraper accesses your site and finds CSS.'
			},
			{
				title: 'Brand assets',
				url: '/docs/brand',
				description: 'Download the Project Wallace logo for web and print.'
			},
			{
				title: 'The CSS Selection',
				url: '/the-css-selection',
				description: 'Real-world CSS usage from over 100,000 websites.'
			}
		]),
		section('Open source', [
			{
				title: 'Open Source Software',
				url: '/oss',
				description: 'The libraries behind the tools, e.g. the CSS analyzer and parser.'
			},
			{ title: 'GitHub', url: 'https://github.com/projectwallace' }
		]),
		section('Optional', [
			{ title: 'About', url: '/about', description: 'History and frequently asked questions.' },
			{ title: 'Blog RSS feed', url: '/blog/feed.xml', description: 'Full-content feed of all blog posts.' },
			{ title: 'Sitemap', url: '/sitemap.txt', description: 'All pages on the site.' },
			...posts
		])
	].join('\n\n')

	return new Response(body + '\n', {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8'
		}
	})
}
