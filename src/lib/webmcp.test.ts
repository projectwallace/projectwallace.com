import { test, expect, vi, afterEach } from 'vitest'
import { register_tools } from './webmcp.ts'
import { tools } from './webmcp/tools.ts'

type Registered = {
	name: string
	description: string
	inputSchema: { type: string; properties: object }
	execute: (args: unknown) => Promise<{ content: { type: string; text: string }[]; isError?: boolean }>
}

afterEach(() => {
	vi.unstubAllGlobals()
})

function setup(api_location: 'document' | 'navigator' = 'document') {
	vi.stubGlobal('location', { hostname: 'localhost' })
	const registered = new Map<string, Registered>()
	vi.stubGlobal('document', {})
	vi.stubGlobal('navigator', {})
	vi.stubGlobal(api_location, {
		modelContext: { registerTool: (tool: Registered) => registered.set(tool.name, tool) }
	})
	register_tools()
	return registered
}

async function call(name: string, args: unknown) {
	const result = await setup().get(name)!.execute(args)
	return { ...result, text: result.content[0].text }
}

test('does nothing without modelContext', () => {
	vi.stubGlobal('document', {})
	vi.stubGlobal('navigator', {})
	expect(() => register_tools()).not.toThrow()
})

test('falls back to navigator.modelContext for older browsers', () => {
	expect(setup('navigator').size).toBe(tools.length)
})

test('registers every tool with a name, description and object schema', () => {
	const registered = setup()
	expect(registered.size).toBe(tools.length)
	for (const tool of registered.values()) {
		expect(tool.description.length).toBeGreaterThan(10)
		expect(tool.inputSchema.type).toBe('object')
	}
})

test('does not load implementations when registering', () => {
	const load = vi.fn<() => Promise<{ run: () => string }>>(() => Promise.resolve({ run: () => 'ok' }))
	const original = tools.map((tool) => tool.load)
	for (const tool of tools) {
		tool.load = load
	}
	try {
		setup()
		expect(load).not.toHaveBeenCalled()
	} finally {
		for (const [i, tool] of tools.entries()) {
			tool.load = original[i]
		}
	}
})

test('reports only the tool name to analytics, and only on the production hostname', async () => {
	const fetch_mock = vi.fn<(url: URL) => Promise<void>>(() => Promise.resolve())
	vi.stubGlobal('fetch', fetch_mock)

	await call('minify_css', { css: 'a { color: red }' })
	expect(fetch_mock).not.toHaveBeenCalled()

	const registered = setup()
	vi.stubGlobal('location', { hostname: 'www.projectwallace.com' })
	await registered.get('minify_css')!.execute({ css: 'a { color: red }' })
	expect(fetch_mock).toHaveBeenCalledTimes(1)
	const url = fetch_mock.mock.calls[0][0]
	expect(url.searchParams.get('sid')).toBe('projectwallace.com-webmcp')
	expect(url.searchParams.get('p')).toBe('/webmcp/minify_css')
	expect(url.toString()).not.toContain('color')
})

test('calculate_specificity', async () => {
	const { text } = await call('calculate_specificity', { selectors: '#a .b, c' })
	expect(JSON.parse(text)).toEqual([
		{ selector: '#a .b', specificity: [1, 1, 0] },
		{ selector: 'c', specificity: [0, 0, 1] }
	])
})

test('minify_css', async () => {
	const { text } = await call('minify_css', { css: 'a {\n  color: red;\n}\n' })
	expect(JSON.parse(text)).toMatchObject({ css: 'a{color:red}', bytes_before: 20, bytes_after: 12 })
})

test('prettify_css', async () => {
	const { text } = await call('prettify_css', { css: 'a{color:red}', indent_size: 2 })
	expect((JSON.parse(text) as { css: string }).css).toBe('a {\n  color: red;\n}')
})

test('analyze_css', async () => {
	const { text } = await call('analyze_css', { css: 'a { color: red } b { color: red }' })
	expect(JSON.parse(text)).toHaveProperty('stylesheet')
})

test('analyze_custom_properties', async () => {
	const css =
		':root { --used: 1; --unused: 2 } a { color: var(--used); margin: var(--missing); padding: var(--fb, 1px) }'

	expect(JSON.parse((await call('analyze_custom_properties', { css })).text)).toMatchObject({
		unused: ['--unused'],
		undeclared: ['--missing'],
		undeclared_with_fallback: ['--fb']
	})
	expect(JSON.parse((await call('analyze_custom_properties', { css, filter: 'unused' })).text)).toEqual({
		unused: ['--unused']
	})
	expect(
		(JSON.parse((await call('analyze_custom_properties', { css, search: '!u' })).text) as { unused: string[] }).unused
	).toEqual([])
})

test('extract_design_tokens', async () => {
	const { text, isError } = await call('extract_design_tokens', { css: 'a { color: red; font-size: 12px }' })
	expect(isError).toBeUndefined()
	expect(JSON.parse(text)).toBeTypeOf('object')
})

test('diff_css', async () => {
	const { text } = await call('diff_css', { old_css: 'a { color: red }', new_css: 'a { color: blue }' })
	expect(JSON.parse(text)).toMatchObject({ lines_added: 1, lines_removed: 1 })
})

test('css_code_quality', async () => {
	const { text } = await call('css_code_quality', { css: 'a { color: red }' })
	expect(JSON.parse(text)).toHaveProperty('performance')
})

test('baseline_overview', async () => {
	const { text } = await call('baseline_overview', { css: 'a { display: grid }' })
	expect(JSON.parse(text)).toHaveProperty('summary.widely_available')
})

test('css_layer_tree', async () => {
	const { text } = await call('css_layer_tree', { css: '@layer base, components; @layer base { a { color: red } }' })
	expect(JSON.parse(text)).toBeInstanceOf(Array)
})

test('parse_css_ast', async () => {
	const { text } = await call('parse_css_ast', { css: 'a { color: red }' })
	expect(JSON.parse(text)).toHaveProperty('children')
})

test('returns errors as tool results instead of throwing', async () => {
	const result = await call('analyze_css', {})
	expect(result.isError).toBe(true)
	expect(result.text).toContain('css')

	expect((await call('calculate_specificity', { selectors: '{{' })).isError).toBe(true)
})
