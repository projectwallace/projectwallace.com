import { test, expect, type APIResponse } from '@playwright/test'
import { deployed, SKIP_REASON } from '#tests/deployed.ts'

test.describe('llms.txt', () => {
	let response: APIResponse
	let body: string

	test.beforeAll(async ({ request }) => {
		response = await request.get('/llms.txt')
		body = await response.text()
	})

	test('responds with 200', () => {
		expect(response.status()).toBe(200)
	})

	test('is served as plain text', () => {
		expect(response.headers()['content-type'].startsWith('text/plain')).toBe(true)
	})

	test('is served as UTF-8', () => {
		// The local preview server doesn't add a charset to prerendered files, the host does
		test.skip(!deployed, SKIP_REASON)
		expect(response.headers()['content-type'].toLowerCase()).toContain('charset=utf-8')
	})

	test('is not empty', () => {
		expect(body.trim()).not.toBe('')
	})
})
