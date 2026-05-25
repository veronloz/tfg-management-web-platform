import { test, expect } from '@playwright/test';

// DESTRUCTIU (parcial): els tests de cancel·lar són read-only; el de rebuig modifica dades.
// Requereix DB recén sembrada (npm run db:setup al backend) per garantir almenys 1 proposta PENDING.

test.describe('Coordinator: Pending Proposals Validation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/pending-proposals');
    await expect(page.getByText('Pending Validations')).toBeVisible();
  });

  test('mostra el llistat de propostes pendents', async ({ page }) => {
    const cards = page.locator('h3');
    await expect(cards.first()).toBeVisible();
  });

  test('cancel·lar un rebuig tanca el formulari sense modificar dades', async ({ page }) => {
    await page.getByRole('button', { name: 'Reject' }).first().click();

    await expect(page.getByPlaceholder('Rejection reason (required)')).toBeVisible();
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByPlaceholder('Rejection reason (required)')).not.toBeVisible();
  });

  test('el formulari de rebuig requereix motiu', async ({ page }) => {
    await page.getByRole('button', { name: 'Reject' }).first().click();

    await page.getByRole('button', { name: 'Confirm reject' }).click();
    await expect(page.getByText('Rejection reason is required')).toBeVisible();

    await page.getByRole('button', { name: 'Cancel' }).click();
  });

  // Destructiu — ha de ser l'últim test del describe per no buidar la llista
  test('rebutjar una proposta: introduir motiu i confirmar la treu del llistat', async ({
    page,
  }) => {
    const firstTitle = await page.locator('h3').first().textContent();

    await page.getByRole('button', { name: 'Reject' }).first().click();
    await page.getByPlaceholder('Rejection reason (required)').fill('Test: proposta duplicada');
    await page.getByRole('button', { name: 'Confirm reject' }).click();

    if (firstTitle) {
      await expect(page.getByText(firstTitle.trim())).not.toBeVisible();
    }
  });
});
