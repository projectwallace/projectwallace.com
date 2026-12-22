import { tools } from './webmcp/tools.ts'
import { to_json } from './webmcp/serialize.ts'
import { SITE_HOSTNAME, SITE_ORIGIN } from './site.ts'

const COLLECT_URL = 'https://counterscale.bartveneman.workers.dev/collect'
// Separate Counterscale site, so agent calls don't inflate the human pageview numbers
const SITE_ID = 'projectwallace.com-webmcp'

/**
 * Counterscale only knows pageviews, so a tool call is reported as a view of `/webmcp/<tool>`.
 * Only the tool name is sent, never its arguments.
 */
function track_call(tool_name: string) {
	if (location.hostname !== SITE_HOSTNAME) {
		return
	}
	const url = new URL(COLLECT_URL)
	url.searchParams.set('sid', SITE_ID)
	url.searchParams.set('h', SITE_ORIGIN)
	url.searchParams.set('p', `/webmcp/${tool_name}`)
	url.searchParams.set('ht', '1')
	fetch(url, { keepalive: true, mode: 'no-cors' }).catch(() => {})
}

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
 * Chromium moved the API from `navigator.modelContext` to `document.modelContext`.
 * Support both so older browsers keep working.
 */
function get_model_context(): ModelContext | undefined {
	return (
		(document as Document & { modelContext?: ModelContext }).modelContext ??
		(navigator as Navigator & { modelContext?: ModelContext }).modelContext
	)
}

/**
 * Registers all tools with the browser's WebMCP `modelContext`.
 * Only schemas are registered here; every tool's implementation (and the
 * libraries it needs) is lazy-loaded on first call.
 */
export function register_tools() {
	const model_context = get_model_context()
	if (!model_context) {
		return
	}

	for (const tool of tools) {
		try {
			const registration = model_context.registerTool({
				name: tool.name,
				description: tool.description,
				inputSchema: tool.inputSchema,
				async execute(args) {
					track_call(tool.name)
					try {
						const { run } = await tool.load()
						const result = await run(args ?? {})
						return { content: [{ type: 'text', text: typeof result === 'string' ? result : to_json(result) }] }
					} catch (error) {
						const message = error instanceof Error ? error.message : String(error)
						return { content: [{ type: 'text', text: message }], isError: true }
					}
				}
			})
			// Newer implementations return a promise that rejects instead of throwing
			Promise.resolve(registration).catch((error) => {
				console.warn(`[webmcp] Could not register ${tool.name}:`, error)
			})
		} catch (error) {
			// Already registered (e.g. client-side navigation or HMR) or unsupported
			console.warn(`[webmcp] Could not register ${tool.name}:`, error)
		}
	}
}
