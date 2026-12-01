/**
 * JSON.stringify that survives analyzer output: Maps and Sets become plain
 * objects/arrays and (potentially huge) `locations` arrays are dropped.
 */
export function to_json(value: unknown): string {
	return JSON.stringify(
		value,
		(key, val: unknown): unknown => {
			if (key === 'locations') {
				return undefined
			}
			if (val instanceof Map) {
				return Object.fromEntries(val)
			}
			if (val instanceof Set) {
				return Array.from(val)
			}
			return val
		},
		2
	)
}
