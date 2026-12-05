import type { Locator, Page } from '@playwright/test'
import { test, expect } from '#tests/fixtures.ts'
import type { CSSOrigin } from '#lib/css-origins.ts'

const fixture = [
	{
		type: 'link',
		href: 'https://example.com/test.css',
		url: 'https://example.com/test.css',
		media: undefined,
		rel: 'stylesheet',
		css: 'test-link-element {}'
	},
	{
		type: 'link',
		href: 'https://example.com/test.css',
		url: 'https://example.com/test.css',
		media: '(min-width: 1000px)',
		rel: 'stylesheet',
		css: 'test-link-element {}'
	},
	{
		type: 'style',
		href: 'https://example.com',
		css: 'style-tag-css {}'
	},
	{
		type: 'import',
		url: 'https://example.com',
		href: 'https://example.com',
		css: '@import url(test); import-css {}'
	}
] as CSSOrigin[]

test.beforeEach(async ({ page }) => {
	await page.route('/api/get-css*', async (route) => {
		await route.fulfill({ json: fixture })
	})
	await page.route('https://example.com*', async (route) => {
		await route.fulfill({ body: fixture[0].css })
	})

	await page.goto('/analyze-css', { waitUntil: 'domcontentloaded' })
	await expect(page).toBeHydrated()

	// Fill in a URL
	await page.getByLabel('Website URL').fill(`example.com`)

	// click 'Analyze URL'
	await page.getByRole('button', { name: 'Analyze URL' }).click()

	// Open the Network devtools panel
	await page.getByRole('tab', { name: 'Network' }).click()
})

test('shows the network panel', async ({ page }) => {
	await expect(page.getByTestId('network-panel')).toBeVisible()

	// Origins are shown
	const origins = page.locator('.network-body tbody').getByRole('row')
	await expect.soft(origins.first()).toBeVisible()
	await expect.soft(origins).toHaveCount(fixture.length)

	// Each origin shows all the data
	for (const origin of await origins.all()) {
		await expect.soft(origin.getByLabel('Link to origin')).not.toBeEmpty()
		await expect.soft(origin.getByLabel('type')).not.toBeEmpty()
		await expect.soft(origin.getByLabel('filesize')).not.toBeEmpty()
	}

	// Totals are shown
	await expect.soft(page.getByTestId('network-origins-count')).toHaveText(fixture.length.toString())
	await expect.soft(page.getByTestId('network-total-filesize')).not.toBeEmpty()
	await expect(page.locator('.network-totals')).not.toContainText('hidden by filter')
})

test.describe('Unchecking a single origin', () => {
	let total: Locator
	let first_checkbox: Locator
	let footer: Locator

	test.beforeEach(async ({ page }) => {
		footer = page.locator('.network-totals')
		total = page.getByTestId('network-origins-count')
		first_checkbox = page.locator('.network-body tbody').getByRole('row').first().getByRole('checkbox')
		// Uncheck an item
		await first_checkbox.click()
	})

	test('updates the footer totals', async () => {
		// Check that the totals were updated
		await expect(total).toHaveText((fixture.length - 1).toString())
		// Turn the origin back on
		await first_checkbox.click()
		// Check that the totals were updated again
		await expect(total).toHaveText(fixture.length.toString())
	})

	test('shows X files are hidden in footer', async () => {
		await expect(footer).toContainText('1 hidden by filter')
	})

	test('Marks the "select all" checkbox as indeterminate', async ({ page }) => {
		const check_all = page.getByLabel('Toggle all sources')
		await expect(check_all).toBeChecked({ indeterminate: true })

		// Turn the origin back on
		await first_checkbox.click()
		// Check that the "select all" checkbox is checked again
		await expect(check_all).toBeChecked({ indeterminate: false })
	})
})

test('Toggle-all-checkbox updates footer and checks or unchecks all origins', async ({ page }) => {
	const check_all = page.getByLabel('Toggle all sources')
	const total = page.getByTestId('network-origins-count')

	// Uncheck all items
	await check_all.click()
	// Check that the total is 0
	await expect(total).toHaveText('0')
	await expect(page.locator('.network-totals')).toContainText(`(${fixture.length} hidden by filter)`)
	// Enable all items
	await check_all.click()
	// Check that the total is correct
	await expect(total).toHaveText(fixture.length.toString())
})

test('Unchecking all origins marks the "select all" checkbox as unchecked', async ({ page }) => {
	const check_all = page.getByLabel('Toggle all sources')
	const rows = page.locator('.network-body tbody').getByRole('row')
	// Uncheck all items
	for (const row of await rows.all()) {
		const checkbox = row.getByRole('checkbox')
		await checkbox.uncheck()
	}
	// Check that the "select all" checkbox is unchecked
	await expect(check_all).not.toBeChecked()
})

test.describe('Inspecting an origin', () => {
	let first_origin: Locator
	let css_slide: Locator

	test.beforeEach(({ page }) => {
		first_origin = page.locator('.network-body tbody').getByRole('row').first()
		css_slide = page.getByTestId('css-slide')
	})

	test('Clicking an origin opens the CSS view and highlights the active origin', async () => {
		// Open the CSS Slide
		await first_origin.click()
		await expect.soft(css_slide).toBeVisible()

		// Check that the CSS Slide is shown
		await expect.soft(css_slide.getByRole('button', { name: 'Format CSS' })).toBeVisible()
		await expect.soft(css_slide.getByRole('button', { name: 'Copy CSS' })).toBeVisible()

		// Check that the clicked origin is highlighted in the table
		await expect.soft(first_origin).toHaveAttribute('aria-selected', 'true')
	})

	test('Shows the pane resizer handle on hover and focus', async ({ page }) => {
		await first_origin.click()
		const resizer = page.locator('[data-pane-resizer]')
		const handle = resizer.locator('.pane-resizer')
		// The layout shift after clicking can put the resizer under the pointer
		await page.mouse.move(0, 0)
		await expect(handle).toHaveCSS('opacity', '0')

		await resizer.hover()
		await expect(handle).toHaveCSS('opacity', '1')

		await page.mouse.move(0, 0)
		await expect(handle).toHaveCSS('opacity', '0')

		await resizer.focus()
		await expect(handle).toHaveCSS('opacity', '1')
	})

	test('Resizes the panes by dragging the pane resizer', async ({ page }) => {
		await first_origin.click()
		const resizer = page.locator('[data-pane-resizer]')
		const first_pane = page.locator('[data-pane]').first()
		await resizer.scrollIntoViewIfNeeded()
		const initial_width = (await first_pane.boundingBox())!.width
		const box = (await resizer.boundingBox())!
		const x = box.x + box.width / 2
		const y = box.y + box.height / 2

		await page.mouse.move(x, y)
		await page.mouse.down()
		await page.mouse.move(x - 100, y, { steps: 5 })
		await page.mouse.up()

		await expect.poll(async () => (await first_pane.boundingBox())!.width).toBeLessThan(initial_width)
	})

	test('Shift+clicking an origin opens the HTML/CSS in a new tab', async ({ context }) => {
		const new_page_promise: Promise<Page> = new Promise((resolve) => {
			context.once('page', resolve)
		})

		// Shift+click the origin
		await first_origin.click({ modifiers: ['Shift'] })

		// Check that the new tab is opened
		const new_page = await new_page_promise
		const pages = context.pages()
		expect.soft(pages).toHaveLength(2)
		if ('url' in fixture[0]) {
			expect.soft(new_page.url()).toContain(fixture[0].url)
		}

		// Check that the click did not select the origin
		// await expect.soft(first_origin).not.toHaveClass(/highlight/)

		// Check that the click did not cause the CSS Slide to be shown
		await expect.soft(css_slide).not.toBeVisible()
	})

	test('Allows the selected CSS to be copied', async ({ page, context }) => {
		// Open the CSS Slide
		await first_origin.click()

		await context.grantPermissions(['clipboard-write', 'clipboard-read'])
		await css_slide.getByRole('button', { name: 'Copy CSS' }).click()
		const clipboard_text = await page.evaluate(async () => {
			const txt = await navigator.clipboard.readText()
			return txt
		})
		expect(clipboard_text).toBe('test-link-element {}')
	})

	test('Allows the selected CSS to be formatted', async ({ page, context }) => {
		// Open the CSS Slide
		await first_origin.click()

		await context.grantPermissions(['clipboard-write', 'clipboard-read'])
		await css_slide.getByRole('button', { name: 'Format CSS' }).click()
		// Hacky way to get the formatted CSS
		await css_slide.getByRole('button', { name: 'Copy CSS' }).click()
		const clipboard_text = await page.evaluate(async () => {
			const txt = await navigator.clipboard.readText()
			return txt
		})
		expect(clipboard_text).toBe('test-link-element {}')
	})

	test('Closing the origin detail view hides the CSS view and un-highlights the selected origin', async ({ page }) => {
		// Open the CSS Slide
		await first_origin.click()

		await page.getByRole('button', { name: 'Close panel' }).click()

		await expect.soft(css_slide).not.toBeVisible()
		await expect.soft(first_origin).not.toHaveAttribute('aria-selected', 'true')
	})
})
