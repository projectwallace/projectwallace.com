import { readdirSync } from 'node:fs'
import { test, expect } from '#tests/fixtures.ts'

const files = readdirSync('src/lib/img/brand').filter((file) => /\.(svg|png)$/.test(file))

test('does SEO well', async ({ page }) => {
	await page.goto('/docs/brand', { waitUntil: 'domcontentloaded' })

	await expect.soft(page).toHaveSeoTitle()
	await expect.soft(page).toHaveCanonical()
	await expect.soft(page).toHaveMetaDescription()
	await expect.soft(page).toHaveH1()
	await expect.soft(page).not.toHaveHorizontalOverflow()
})

test('is linked from the docs menu', async ({ page }) => {
	await page.goto('/docs/brand', { waitUntil: 'domcontentloaded' })

	const link = page.getByRole('link', { name: 'Brand assets', exact: true })
	await expect.soft(link).toHaveAttribute('href', '/docs/brand')
	await expect.soft(link).toHaveAttribute('aria-current', 'true')
})

test('offers a working download for every logo file', async ({ page, request }) => {
	await page.goto('/docs/brand', { waitUntil: 'domcontentloaded' })

	const links = page.getByRole('link', { name: /^Download (SVG|PNG)/ })
	await expect(links).toHaveCount(files.length)

	const labels = await links.evaluateAll((elements) => elements.map((element) => element.textContent.trim()))
	expect.soft(new Set(labels).size).toBe(files.length)

	const downloads = await links.evaluateAll((elements) =>
		elements.map((element) => ({
			filename: element.getAttribute('download'),
			url: element.getAttribute('href') ?? ''
		}))
	)
	expect
		.soft(new Set(downloads.map(({ filename }) => filename)))
		.toEqual(new Set(files.map((file) => `project-wallace-${file}`)))

	await Promise.all(
		downloads.map(async ({ url }) => {
			const response = await request.get(url)
			expect.soft(response.status(), url).toBe(200)
			expect.soft(response.headers()['content-type'], url).toMatch(/^image\//)
		})
	)
})

test.describe('filters', () => {
	test.beforeEach(async ({ page }) => {
		// Wait for hydration, otherwise the first click can get lost
		await page.goto('/docs/brand', { waitUntil: 'networkidle' })
	})

	const cases = [
		{ group: 'Medium', option: 'Print', matches: (file: string) => file.includes('-print') },
		{ group: 'Medium', option: 'Web', matches: (file: string) => !file.includes('-print') },
		{ group: 'Size', option: 'Small', matches: (file: string) => file.includes('-8cm') || !file.includes('-slashes') },
		{ group: 'Size', option: 'Large', matches: (file: string) => !file.includes('-8cm') && file.includes('-slashes') },
		{ group: 'Color', option: 'Brand', matches: (file: string) => !/-(black|white)/.test(file) },
		{ group: 'Color', option: 'White', matches: (file: string) => file.includes('-white') },
		{ group: 'Color', option: 'Black', matches: (file: string) => file.includes('-black') },
		{ group: 'Outline', option: 'Yes', matches: (file: string) => /-(inverse|outline)/.test(file) },
		{ group: 'Outline', option: 'No', matches: (file: string) => !/-(inverse|outline)/.test(file) }
	]

	for (const { group, option, matches } of cases) {
		test(`${group}: ${option}`, async ({ page }) => {
			const expected = files.filter((file) => matches(file)).length
			const radios = page.getByRole('group', { name: group, exact: true })
			const links = page.getByRole('link', { name: /^Download SVG/ })

			await radios.getByRole('radio', { name: option, exact: true }).check()
			await expect.soft(links).toHaveCount(expected)
			await expect.soft(page.getByRole('status')).toHaveText(`Showing ${expected} of ${files.length} logos`)

			await radios.getByRole('radio', { name: 'All', exact: true }).check()
			await expect.soft(links).toHaveCount(files.length)
		})
	}

	test('has a heading', async ({ page }) => {
		await expect(page.getByRole('heading', { name: 'Filter logos', level: 2 })).toBeVisible()
	})

	test('combines filters and explains empty layouts', async ({ page }) => {
		for (const [group, option] of [
			['Medium', 'Print'],
			['Size', 'Small'],
			['Color', 'White'],
			['Outline', 'Yes']
		] as const) {
			await page
				.getByRole('group', { name: group, exact: true })
				.getByRole('radio', { name: option, exact: true })
				.check()
		}

		const links = page.getByRole('link', { name: /^Download SVG/ })
		await expect.soft(links).toHaveCount(1)
		await expect.soft(links).toHaveAttribute('download', 'project-wallace-mark-slashes-print-inverse-8cm-white.svg')
		await expect
			.soft(page.getByRole('region', { name: 'W only' }))
			.toContainText('No logos in this layout match your filters.')
	})
})
