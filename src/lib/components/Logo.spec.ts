import type { Locator } from '@playwright/test'
import { test, expect } from '#tests/fixtures.ts'

let logo: Locator

test.beforeEach(async ({ page }) => {
	await page.goto('/', { waitUntil: 'domcontentloaded' })
	logo = page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Project Wallace' })
})

test('should have an accessible name', async () => {
	await expect.soft(logo).toHaveAccessibleName('Project Wallace')
})

test('should link to the homepage', async () => {
	await expect.soft(logo).toHaveAttribute('href', '/')
})

test('should show the mark and the wordmark on large screens', async ({ page }) => {
	await page.setViewportSize({ width: 1024, height: 768 })
	const box = await logo.locator('.image').boundingBox()
	expect.soft(box!.width / box!.height).toBeCloseTo(403 / 128, 1)
})

test('should show only the square mark on small screens', async ({ page }) => {
	await page.setViewportSize({ width: 400, height: 768 })
	const box = await logo.locator('.image').boundingBox()
	expect.soft(box!.width / box!.height).toBeCloseTo(1, 1)
})
