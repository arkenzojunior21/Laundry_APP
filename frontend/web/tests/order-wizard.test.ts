import { test, expect } from '@playwright/test'

test.describe('Order Wizard Flow', () => {
  test('should navigate to order page', async ({ page }) => {
    await page.goto('/orders')
    await expect(page).toHaveURL('/orders')
  })

  test('should navigate to signin page', async ({ page }) => {
    await page.goto('/auth/signin')
    await expect(page).toHaveURL('/auth/signin')
  })

  test('should have reports page', async ({ page }) => {
    await page.goto('/(platform)/reports')
    await expect(page).toMatch(/lapor/i)
  })
})
