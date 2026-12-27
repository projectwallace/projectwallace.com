import { readdirSync } from 'node:fs'
import { test, expect } from '#tests/fixtures.ts'

const files = readdirSync('src/lib/img/brand').filter((file) => /\.(svg|png)$/.test(file))
const logos = files.filter((file) => file.endsWith('.svg')).map((file) => file.replace('.svg', ''))

function is_round(name: string) {
	return name.startsWith('round')
}

function is_white(name: string) {
	return name.endsWith('-white') || name.endsWith('-dark')
}

function is_black(name: string) {
	return name.endsWith('-black') || (is_round(name) && name.endsWith('-light'))
}

function is_teal(name: string) {
	return /-(teal|color)/.test(name) || /^(logo|vertical|mark)(-inverse)?(-on-light)?$/.test(name)
}

function is_for_light(name: string) {
	return name.endsWith('-black') || name.endsWith('-on-light')
}

function is_outline(name: string) {
	return !is_round(name) && /-outline|-slashes.*-inverse/.test(name)
}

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

test('shows every logo as SVG', async ({ page }) => {
	await page.goto('/docs/brand', { waitUntil: 'domcontentloaded' })

	const images = page.locator('main .logos img')
	await expect(images).toHaveCount(logos.length)
	const urls = await images.evaluateAll((elements) => elements.map((element) => element.getAttribute('src') ?? ''))
	expect.soft(urls.filter((url) => !/\.svg(\?|$)/.test(url))).toEqual([])
	expect.soft(new Set(urls).size).toBe(logos.length)
})

test.describe('filters', () => {
	test.beforeEach(async ({ page }) => {
		// Wait for hydration, otherwise the first click can get lost
		await page.goto('/docs/brand', { waitUntil: 'networkidle' })
	})

	const cases = [
		{ group: 'Medium', option: 'Print', matches: (name: string) => name.includes('-print') },
		{ group: 'Medium', option: 'Web', matches: (name: string) => !name.includes('-print') },
		{ group: 'Size', option: 'Small', matches: (name: string) => name.includes('-8cm') || !name.includes('-slashes') },
		{ group: 'Size', option: 'Large', matches: (name: string) => !name.includes('-8cm') && name.includes('-slashes') },
		{
			group: 'Color',
			option: 'Gradient',
			matches: (name: string) => !is_white(name) && !is_black(name) && !is_teal(name)
		},
		{ group: 'Color', option: 'Teal', matches: is_teal },
		{ group: 'Color', option: 'White', matches: is_white },
		{ group: 'Color', option: 'Black', matches: is_black },
		{ group: 'Background', option: 'Light', matches: (name: string) => is_round(name) || is_for_light(name) },
		{ group: 'Background', option: 'Dark', matches: (name: string) => is_round(name) || !is_for_light(name) },
		{ group: 'Outline', option: 'Yes', matches: is_outline },
		{ group: 'Outline', option: 'No', matches: (name: string) => !is_outline(name) }
	]

	for (const { group, option, matches } of cases) {
		test(`${group}: ${option}`, async ({ page }) => {
			const expected = logos.filter((name) => matches(name)).length
			const radios = page.getByRole('group', { name: group, exact: true })
			const links = page.getByRole('link', { name: /^Download SVG/ })

			await radios.getByRole('radio', { name: option, exact: true }).check()
			await expect.soft(links).toHaveCount(expected)
			await expect.soft(page.getByRole('status')).toHaveText(`Showing ${expected} of ${logos.length} logos`)

			await radios.getByRole('radio', { name: 'All', exact: true }).check()
			await expect.soft(links).toHaveCount(logos.length)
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
		const filenames = await links.evaluateAll((elements) => elements.map((element) => element.getAttribute('download')))
		expect
			.soft(filenames)
			.toEqual(
				['logo', 'vertical', 'mark'].map((group) => `project-wallace-${group}-slashes-print-inverse-8cm-white.svg`)
			)
		await expect
			.soft(page.getByRole('region', { name: 'W only' }))
			.toContainText('No logos in this layout match your filters.')
	})

	test('syncs filters to the URL', async ({ page }) => {
		await page.goto('/docs/brand?ref=test#round', { waitUntil: 'networkidle' })
		const color = page.getByRole('group', { name: 'Color', exact: true })
		const medium = page.getByRole('group', { name: 'Medium', exact: true })

		const teal = color.getByRole('radio', { name: 'Teal', exact: true })
		await teal.check()
		await expect(page).toHaveURL('/docs/brand?ref=test&color=teal#round')
		await expect.soft(teal).toBeFocused()
		await expect.soft(teal).toBeInViewport()

		await medium.getByRole('radio', { name: 'Print', exact: true }).check()
		await expect(page).toHaveURL('/docs/brand?ref=test&color=teal&medium=print#round')

		await color.getByRole('radio', { name: 'All', exact: true }).check()
		await expect(page).toHaveURL('/docs/brand?ref=test&medium=print#round')
	})

	test('applies filters from a shared URL', async ({ page }) => {
		await page.goto('/docs/brand?color=teal&medium=print#round', { waitUntil: 'networkidle' })

		const expected = logos.filter((name) => is_teal(name) && name.includes('-print')).length
		await expect.soft(page.getByRole('link', { name: /^Download SVG/ })).toHaveCount(expected)
		await expect.soft(page.getByRole('status')).toHaveText(`Showing ${expected} of ${logos.length} logos`)
		for (const [group, option] of [
			['Color', 'Teal'],
			['Medium', 'Print'],
			['Size', 'All']
		] as const) {
			await expect
				.soft(page.getByRole('group', { name: group, exact: true }).getByRole('radio', { name: option, exact: true }))
				.toBeChecked()
		}
		await expect.soft(page.getByRole('heading', { name: 'Round', exact: true, level: 2 })).toBeInViewport()

		// The menu links to the page without filters
		await page.getByRole('link', { name: 'Brand assets', exact: true }).click()
		await expect(page).toHaveURL('/docs/brand')
		await expect.soft(page.getByRole('link', { name: /^Download SVG/ })).toHaveCount(logos.length)
	})

	test('ignores unknown filter values in the URL', async ({ page }) => {
		await page.goto('/docs/brand?color=purple', { waitUntil: 'networkidle' })
		await expect.soft(page.getByRole('link', { name: /^Download SVG/ })).toHaveCount(logos.length)
	})
})
