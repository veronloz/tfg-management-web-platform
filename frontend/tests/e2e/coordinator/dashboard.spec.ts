import { test, expect } from '@playwright/test';

test.describe('Coordinator Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/dashboard');
  });

  test('mostra les 4 targetes de mètriques', async ({ page }) => {
    await expect(page.getByText('Pending proposals')).toBeVisible();
    await expect(page.getByText('Proposals without tutor')).toBeVisible();
    await expect(page.getByText('Registered students')).toBeVisible();
    await expect(page.getByText('Registered professors')).toBeVisible();
  });

  test('les targetes mostren números', async ({ page }) => {
    const cards = page.locator('a[href]').filter({ hasText: /\d+/ });
    await expect(cards).not.toHaveCount(0);
  });

  test('click a "Pending proposals" navega a /pending-proposals', async ({ page }) => {
    await page.getByText('Pending proposals').click();
    await expect(page).toHaveURL('/pending-proposals');
    await expect(page.getByText('Pending Validations')).toBeVisible();
  });

  test('click a "Registered students" navega a /registered-students', async ({ page }) => {
    await page.getByText('Registered students').click();
    await expect(page).toHaveURL('/registered-students');
    await expect(page.getByText('Registered Students')).toBeVisible();
  });

  test('click a "Registered professors" navega a /registered-professors', async ({ page }) => {
    await page.getByText('Registered professors').click();
    await expect(page).toHaveURL('/registered-professors');
    await expect(page.getByText('Registered Professors')).toBeVisible();
  });
});
