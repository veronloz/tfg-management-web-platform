import { test, expect } from '@playwright/test';

// Tests destructius — requereix DB recén sembrada (npm run db:setup al backend).
// Compte: student_no_proposal_without_selection@autonoma.cat (menció: Enginyeria de Computadors)
//
// ORDRE IMPORTANT (un sol fitxer garanteix execució serial):
//   1. Tests de selecció (read-only i un de destructiu final)
//   2. Tests de creació (destructiu)
//
// La proposta de seed disponible per selecció: "Optimització de pipelines CI/CD amb contenidors"

// ─── Seleccionar proposta ────────────────────────────────────────────────────

test.describe('Student: Seleccionar proposta', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/proposals/available-for-selection');
    await expect(page.getByText('Explorar propostes disponibles')).toBeVisible();
  });

  test('mostra propostes disponibles per a la menció de l\'estudiant', async ({ page }) => {
    await expect(page.locator('h3').first()).toBeVisible();
  });

  test('clicar "Seleccionar proposta" obre el dialog de motivació', async ({ page }) => {
    await page.getByRole('button', { name: 'Seleccionar proposta' }).first().click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(page.locator('.ql-editor')).toBeVisible();
  });

  test('cancel·lar el dialog no modifica la llista', async ({ page }) => {
    const initialCount = await page.locator('h3').count();
    await page.getByRole('button', { name: 'Seleccionar proposta' }).first().click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Rechazar' }).click();

    await expect(dialog).not.toBeVisible();
    expect(await page.locator('h3').count()).toBe(initialCount);
  });

  // DESTRUCTIU — ha de ser l'últim test de selecció
  test('seleccionar amb motivació treu la proposta del llistat', async ({ page }) => {
    await expect(page.locator('h3').first()).toBeVisible();
    const initialCount = await page.locator('h3').count();

    await page.getByRole('button', { name: 'Seleccionar proposta' }).first().click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    const editor = page.locator('.ql-editor');
    await editor.click();
    await editor.fill('Motivació de test: m\'interessa molt aquest projecte.');

    await dialog.getByRole('button', { name: 'Aceptar' }).click();
    await expect(dialog).not.toBeVisible();

    expect(await page.locator('h3').count()).toBeLessThan(initialCount);
  });
});

// ─── Crear proposta ──────────────────────────────────────────────────────────
// Corre DESPRÉS de la selecció per no bloquejar available-for-selection

test.describe('Student: Crear proposta', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/proposals/new');
    await expect(page.getByRole('heading', { name: 'New Proposal' })).toBeVisible();
  });

  test('el formulari mostra els camps obligatoris', async ({ page }) => {
    await expect(page.getByLabel('Títol')).toBeVisible();
    await expect(page.getByLabel('Descripció')).toBeVisible();
    await expect(page.getByLabel('Menció')).toBeVisible();
    await expect(page.getByLabel('Any acadèmic')).toBeVisible();
    await expect(page.getByLabel('Nombre de places')).toBeVisible();
  });

  test('enviar el formulari buit mostra errors de validació natius', async ({ page }) => {
    await page.getByRole('button', { name: 'Create Proposal' }).click();
    await expect(page).toHaveURL('/proposals/new');
  });

  // DESTRUCTIU — ha de ser l'últim test
  test('crear una proposta correcta redirigeix a /proposals amb missatge flash', async ({
    page,
  }) => {
    await page.getByLabel('Títol').fill('Proposta de test E2E');
    await page.getByLabel('Descripció').fill('Descripció mínima per al test automatitzat.');
    await page.getByLabel('Menció').selectOption({ index: 1 });
    await page.getByRole('button', { name: 'Create Proposal' }).click();

    await page.waitForURL('/proposals');
    await expect(
      page.getByText('Proposal created. Awaiting coordinator validation.'),
    ).toBeVisible();
  });
});
