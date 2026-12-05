import { convert } from '@projectwallace/css-time-sort'

export function validate(time: string) {
	const normalized = convert(time)
	if (normalized < 0) {
		return false
	}
	if (normalized === Number.MAX_SAFE_INTEGER) {
		return false
	}
	return true
}
