import { expect, test } from '#tests/fixtures.ts'
import type { CSSOrigin } from '#lib/css-origins.ts'

const fixture = [
	{
		type: 'link',
		href: 'https://example.com/test.css',
		url: 'https://example.com/test.css',
		media: undefined,
		rel: 'stylesheet',
		css: 'test-link-element {}'
	}
] satisfies CSSOrigin[]

test.describe('DevTools Panel', () => {
	test.beforeEach(async ({ page }) => {
		await page.route('/api/get-css*', async (route) => {
			await route.fulfill({ json: fixture })
		})

		await page.goto('/analyze-css', { waitUntil: 'domcontentloaded' })
		await expect(page).toBeHydrated()

		// Fill in a URL
		await page.getByLabel('Website URL').fill(`example.com`)

		// click 'Analyze URL'
		await page.getByRole('button', { name: 'Analyze URL' }).click()
	})

	test('Always shows devtools tabs', async ({ page }) => {
		const devtools = page.getByTestId('devtools')
		const tabs = devtools.getByRole('tablist')
		await expect.soft(tabs).toBeVisible()
		await expect.soft(tabs).toBeInViewport({ ratio: 1 })
	})

	test('Tab Panels are initially hidden', async ({ page }) => {
		const devtools = page.getByTestId('devtools')
		await expect(devtools.getByRole('tabpanel')).toHaveCount(0)
	})

	test('Click a tab opens the devtools and marks the clicked tab as active', async ({ page }) => {
		const devtools = page.getByTestId('devtools')
		const tabs = devtools.getByRole('tab')
		const panels = devtools.getByRole('tabpanel')
		await tabs.nth(0).click()

		await expect.soft(tabs.nth(0)).toHaveAttribute('data-state', 'active')
		await expect.soft(panels.nth(0)).toBeVisible()
	})

	test('Clicking a not-current tab switches to that tab', async ({ page }) => {
		const devtools = page.getByTestId('devtools')
		const tabs = devtools.getByRole('tab')
		const panels = devtools.getByRole('tabpanel', { includeHidden: true })

		// Open the first tab
		await tabs.nth(0).click()
		await expect.soft(tabs.nth(0)).toHaveAttribute('data-state', 'active')
		await expect.soft(tabs.nth(1)).toHaveAttribute('data-state', 'inactive')
		await expect.soft(panels.nth(0)).toBeVisible()
		await expect.soft(panels.nth(1)).not.toBeVisible()

		// Click the second tab
		await tabs.nth(1).click()
		await expect.soft(tabs.nth(1)).toHaveAttribute('data-state', 'active')
		await expect.soft(tabs.nth(0)).toHaveAttribute('data-state', 'inactive')
		await expect.soft(panels.nth(1)).toBeVisible()
		await expect.soft(panels.nth(0)).not.toBeVisible()
	})

	test('Pressing arrow keys cycles through the tabs', async ({ page }) => {
		const main = page.getByRole('main')
		const devtools = main.getByTestId('devtools')
		const tabs = devtools.getByRole('tab')
		const panels = devtools.getByRole('tabpanel', { includeHidden: true })

		// Open the first tab and press ArrowRight
		await tabs.nth(0).click()
		await main.press('ArrowRight')

		// Now the next tab is visible
		await expect.soft(tabs.nth(1)).toHaveAttribute('data-state', 'active')
		await expect.soft(panels.nth(1)).toBeVisible()

		// Press ArrowLeft
		await main.press('ArrowLeft')
		await expect.soft(tabs.nth(0)).toHaveAttribute('data-state', 'active')
		await expect.soft(tabs.nth(1)).toHaveAttribute('data-state', 'inactive')
		await expect.soft(panels.nth(0)).toBeVisible()
		await expect.soft(panels.nth(1)).not.toBeVisible()
	})

	test('clicking the Close button hides all panels', async ({ page }) => {
		const main = page.getByRole('main')
		const devtools = main.getByTestId('devtools')
		const tabs = devtools.getByRole('tab')
		const panels = devtools.getByRole('tabpanel')

		await tabs.nth(0).click()
		await main.getByTestId('close-devtools').click()
		await expect.soft(panels).toHaveCount(0)
		await expect.soft(tabs.nth(0)).toHaveAttribute('data-state', 'inactive')
	})

	test('Devtools close when analyzing a new URL', async ({ page }) => {
		const main = page.getByRole('main')
		const devtools = main.getByTestId('devtools')
		const tabs = devtools.getByRole('tab')
		const panels = devtools.getByRole('tabpanel')

		// Open devtools
		await tabs.nth(0).click()
		// And make sure they are open
		await expect.soft(panels).toHaveCount(1)
		await expect.soft(tabs.nth(0)).toHaveAttribute('data-state', 'active')

		// Add more fixtures to make sure the CSS changes
		await page.route('/api/get-css*', async (route) => {
			await route.fulfill({ json: [...fixture, ...fixture] })
		})

		// Analyze a new URL
		await page.getByLabel('Website URL').fill(`example.com`)
		await page.getByRole('button', { name: 'Analyze URL' }).click()

		await expect.soft(panels).toHaveCount(0)
		await expect.soft(tabs.nth(0)).toHaveAttribute('data-state', 'inactive')
	})

	test('Click + drag resize button resizes the devtools', async ({ page }) => {
		const devtools = page.getByTestId('devtools')
		await devtools.getByRole('tab').first().click()
		const resize_button = devtools.getByLabel('Resize devtools')
		const initial_size = await devtools.boundingBox()

		await resize_button.dragTo(resize_button, {
			force: true,
			targetPosition: {
				y: initial_size!.y + 200,
				x: 0
			}
		})

		const new_size = await devtools.boundingBox()
		expect.soft(new_size!.y).toBeGreaterThan(initial_size!.y)
	})

	// TODO: implement test to do resize with keyboard
})
