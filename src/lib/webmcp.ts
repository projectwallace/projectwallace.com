import { tools } from './webmcp/tools.ts'
import { to_json } from './webmcp/serialize.ts'

/**
 * Minimal typing of the (still evolving) WebMCP API.
 * https://github.com/webmachinelearning/webmcp
 */
type ModelContext = {
	registerTool(tool: {
		name: string
		description: string
		inputSchema: unknown
		execute: (args: any) => Promise<{ content: { type: 'text'; text: string }[]; isError?: boolean }>
	}): unknown
}

/**
 * Registers all tools with the browser's WebMCP `navigator.modelContext`.
 * Only schemas are registered here; every tool's implementation (and the
 * libraries it needs) is lazy-loaded on first call.
 */
export function register_tools() {
	let model_context = (navigator as Navigator & { modelContext?: ModelContext }).modelContext
	if (!model_context) {
		return
	}

	for (let tool of tools) {
		try {
			model_context.registerTool({
				name: tool.name,
				description: tool.description,
				inputSchema: tool.inputSchema,
				async execute(args) {
					try {
						let { run } = await tool.load()
						let result = await run(args ?? {})
						return { content: [{ type: 'text', text: typeof result === 'string' ? result : to_json(result) }] }
					} catch (error) {
						let message = error instanceof Error ? error.message : String(error)
						return { content: [{ type: 'text', text: message }], isError: true }
					}
				}
			})
		} catch {
			// Already registered (e.g. client-side navigation or HMR) or unsupported: ignore
		}
	}
}
