export type JsonSchema = {
	type: 'object'
	properties: Record<string, unknown>
	required?: string[]
}

/** Lightweight tool metadata. Must not import any implementation code. */
export type ToolDefinition = {
	name: string
	description: string
	inputSchema: JsonSchema
	/** Lazily loads the implementation, only when an agent calls the tool */
	load: () => Promise<{ run: (args: any) => unknown }>
}
