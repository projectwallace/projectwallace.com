import { isSupported } from '@oddbird/popover-polyfill/fn'
import '#lib/request-idle-callback.polyfill.ts'

export async function init() {
	// Polyfill popover if necessary
	if (!isSupported()) {
		console.warn('Popover API not supported in this browser, applying polyfill')
		await import('@oddbird/popover-polyfill/fn').then(({ apply }) => {
			apply()
		})
	}
}
