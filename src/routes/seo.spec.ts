import { test, expect } from '#tests/fixtures.ts'
import { deployed, SKIP_REASON } from '#tests/deployed.ts'

test('does homepage SEO', async ({ page }) => {
	await page.goto('/', { waitUntil: 'domcontentloaded' })

	await expect.soft(page).toHaveSeoTitle()
	await expect.soft(page).toHaveCanonical({ trailing_slash: true })
	await expect.soft(page).toHaveMetaDescription()
	await expect.soft(page).toHaveH1()
	await expect.soft(page).not.toHaveHorizontalOverflow()
})

test('generic redirects', async ({ page }) => {
	test.skip(!deployed, SKIP_REASON)
	await page.goto('/pricing', { waitUntil: 'domcontentloaded' })
	await expect(page).toHaveURL('/')
})

test('outdated docs/blog', async ({ page }) => {
	test.skip(!deployed, SKIP_REASON)
	await page.goto('/blog/delete-account', { waitUntil: 'domcontentloaded' })
	await expect(page).toHaveURL(/\/blog$/)
})

test.describe('robots.txt', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/robots.txt', { waitUntil: 'domcontentloaded' })
	})

	test('should have link to sitemap', async ({ page }) => {
		const content = await page.locator('pre').first().textContent()
		expect(content).toContain('Sitemap: https://www.projectwallace.com/sitemap.txt')
	})
})
