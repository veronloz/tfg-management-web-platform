import { test, expect } from '@playwright/test';

// DESTRUCTIU: requereix DB recén sembrada (npm run db:setup al backend)
// Compte: pablo@autonoma.cat (mencions: Enginyeria del Software, Computació)
// Proposta disponible al seed: "Chatbot per a la secretaria de l'Escola" (menció: Computació, OPEN_FOR_TUTORING)

test.describe('Professor: Browse available for tutoring', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/proposals/available');
    await expect(page.getByText('Available proposals for tutoring')).toBeVisible();
  });

  test('mostra propostes sense tutor per als mencions del professor', async ({ page }) => {
    const cards = page.locator('h3');
    await expect(cards.first()).toBeVisible();
    // Usem el badge de status, no el text del subtítol que també conté "without tutor"
    await expect(page.locator('span').filter({ hasText: 'WITHOUT TUTOR' }).first()).toBeVisible();
  });

  // Read-only — ha de córrer ABANS del test destructiu
  test('cancel·lar el confirm no modifica el llistat', async ({ page }) => {
    const initialCount = await page.locator('h3').count();

    page.on('dialog', (dialog) => dialog.dismiss());
    await page.getByRole('button', { name: 'Tutor' }).first().click();

    expect(await page.locator('h3').count()).toBe(initialCount);
  });

  // DESTRUCTIU — ha de ser l'últim test del describe
  test('acceptar tutoria elimina la proposta del llistat', async ({ page }) => {
    const cards = page.locator('h3');
    await expect(cards.first()).toBeVisible();
    const initialCount = await cards.count();

    page.on('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Tutor' }).first().click();

    await expect(cards).toHaveCount(initialCount - 1);
  });
});

test.describe('Professor: My Proposals', () => {
  test('mostra les propostes creades pel professor', async ({ page }) => {
    await page.goto('/my-proposals');
    await expect(page.getByText('My Proposals')).toBeVisible();
  });
});
