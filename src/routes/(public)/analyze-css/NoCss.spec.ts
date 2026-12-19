import { test, expect } from '#tests/fixtures.ts'

test('shows a message when no CSS was found for a URL', async ({ page }) => {
	await page.route('/api/get-css*', async (route) => {
		await route.fulfill({ json: [] })
	})

	await page.goto('/analyze-css', { waitUntil: 'domcontentloaded' })
	await expect(page).toBeHydrated()

	await page.getByLabel('Website URL').fill('example.com')
	await page.getByRole('button', { name: 'Analyze URL' }).click()

	await expect(page.getByTestId('no-css-found')).toBeVisible()
	await expect(page.getByTestId('no-css-found')).toContainText('It seems that this source contains no CSS.')
	await expect(page.getByText('Looking for design tokens?')).toBeHidden()
})
