import type { ToolDefinition } from './types.ts'
import { css_input_properties } from './css-input.ts'

/**
 * Metadata only. Implementations are loaded on demand via `load`, so none of
 * the analysis libraries end up in the page's initial JavaScript.
 */
const css_or_url = { type: 'object', properties: css_input_properties } as const

export const tools: ToolDefinition[] = [
	{
		name: 'calculate_specificity',
		description: 'Calculate the CSS specificity ([a, b, c]) of one or more comma-separated selectors.',
		inputSchema: {
			type: 'object',
			properties: { selectors: { type: 'string', description: 'A selector list, e.g. ".a .b, #c > d"' } },
			required: ['selectors']
		},
		load: () => import('./impl/specificity.ts')
	},
	{
		name: 'minify_css',
		description: 'Minify CSS. Returns the minified CSS and the byte sizes before and after.',
		inputSchema: {
			type: 'object',
			properties: { css: { type: 'string', description: 'CSS to minify' } },
			required: ['css']
		},
		load: () => import('./impl/minify.ts')
	},
	{
		name: 'prettify_css',
		description: 'Format/prettify CSS. Uses tabs unless `indent_size` is set, which indents with that many spaces.',
		inputSchema: {
			type: 'object',
			properties: {
				css: { type: 'string', description: 'CSS to format' },
				indent_size: { type: 'integer', minimum: 1, description: 'Indent with this many spaces instead of tabs' }
			},
			required: ['css']
		},
		load: () => import('./impl/prettify.ts')
	},
	{
		name: 'analyze_css',
		description:
			'Analyze CSS (or the CSS of a web page): stylesheet size, rules, selectors, specificity, declarations, colors, fonts, units, z-indexes and more.',
		inputSchema: css_or_url,
		load: () => import('./impl/analyze.ts')
	},
	{
		name: 'lint_css',
		description:
			'Lint CSS (or the CSS of a web page) with the Project Wallace Stylelint plugin. Returns warnings with line, column, rule and message.',
		inputSchema: {
			type: 'object',
			properties: {
				...css_input_properties,
				preset: {
					type: 'string',
					enum: ['recommended', 'performance', 'maintainability', 'correctness', 'designtokens', 'holistic'],
					description: 'Rule preset. Defaults to "recommended".'
				}
			}
		},
		load: () => import('./impl/lint.ts')
	},
	{
		name: 'analyze_custom_properties',
		description:
			'Find unused, undeclared and undeclared-with-fallback CSS custom properties (variables) in CSS or in the CSS of a web page.',
		inputSchema: {
			type: 'object',
			properties: {
				...css_input_properties,
				filter: {
					type: 'string',
					enum: ['all', 'unused', 'undeclared', 'undeclared_with_fallback'],
					description: 'Only return one category. Defaults to "all".'
				},
				search: {
					type: 'string',
					description: 'Only include property names containing this text. Prefix with "!" to exclude matches instead.'
				}
			}
		},
		load: () => import('./impl/custom-properties.ts')
	},
	{
		name: 'extract_design_tokens',
		description:
			'Extract design tokens (colors, font sizes, font families, line heights, border radiuses, shadows, durations, easings) from CSS or from a web page.',
		inputSchema: css_or_url,
		load: () => import('./impl/design-tokens.ts')
	},
	{
		name: 'get_css',
		description: 'Fetch all CSS (link, style, inline and imported) of a public web page. Returns one entry per origin.',
		inputSchema: {
			type: 'object',
			properties: { url: { type: 'string', description: 'Public URL of a web page' } },
			required: ['url']
		},
		load: () => import('./impl/get-css.ts')
	},
	{
		name: 'diff_css',
		description:
			'Diff two CSS snippets after normalizing their formatting. Returns hunks and added/removed line counts.',
		inputSchema: {
			type: 'object',
			properties: {
				old_css: { type: 'string', description: 'The original CSS' },
				new_css: { type: 'string', description: 'The changed CSS' }
			},
			required: ['old_css', 'new_css']
		},
		load: () => import('./impl/diff.ts')
	},
	{
		name: 'css_code_quality',
		description:
			'Score CSS (or the CSS of a web page) between 0 and 100 on performance, maintainability and complexity.',
		inputSchema: css_or_url,
		load: () => import('./impl/code-quality.ts')
	},
	{
		name: 'baseline_overview',
		description:
			'Report which Baseline web platform features (widely available, newly available, limited availability) CSS uses, with usage counts.',
		inputSchema: css_or_url,
		load: () => import('./impl/baseline.ts')
	},
	{
		name: 'css_layer_tree',
		description: 'Return the @layer structure of CSS (or of a web page) as a tree.',
		inputSchema: css_or_url,
		load: () => import('./impl/layers.ts')
	},
	{
		name: 'parse_css_ast',
		description: 'Parse CSS into an AST using @projectwallace/css-parser.',
		inputSchema: {
			type: 'object',
			properties: {
				css: { type: 'string', description: 'CSS to parse' },
				parse_atrule_preludes: { type: 'boolean', description: 'Parse at-rule preludes. Default true.' },
				parse_selectors: { type: 'boolean', description: 'Parse selectors. Default true.' },
				parse_values: { type: 'boolean', description: 'Parse declaration values. Default true.' }
			},
			required: ['css']
		},
		load: () => import('./impl/ast.ts')
	}
]
