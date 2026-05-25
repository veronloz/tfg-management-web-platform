import { test, expect } from '@playwright/test';

// Tests destructius — requereixen DB recén sembrada (npm run db:setup al backend).
// Personatges:
//   - student_no_proposal_with_selection@autonoma.cat   (té seleccions, NO gravades)
//   - student_committed_selection@autonoma.cat          (té seleccions GRAVADES)
//
// L'ordre dins de cada describe importa: els tests destructius (eliminar
// selecció i gravar) van al final perquè canvien l'estat de la BD.

// ─── Estudiant amb seleccions NO gravades ────────────────────────────────────

test.describe('Student: Gravar selecció (no committed)', () => {
  test.use({
    storageState: 'tests/.auth/student-with-selection.json',
  });

  test.beforeEach(async ({ page }) => {
    await page.goto('/my-proposals');
    await expect(page.getByRole('heading', { name: 'Propostes seleccionades' })).toBeVisible();
  });

  test('mostra les seleccions amb badge de prioritat', async ({ page }) => {
    await expect(page.locator('h3').first()).toBeVisible();
    await expect(page.getByText('#1').first()).toBeVisible();
  });

  test('mostra els botons "Gravar selecció" i "Eliminar"', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Gravar selecció' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Eliminar' }).first()).toBeVisible();
  });

  test('clicar "Gravar selecció" obre el dialog de confirmació', async ({ page }) => {
    await page.getByRole('button', { name: 'Gravar selecció' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(/A partir d'ara els professors podran veure't com a candidat/)).toBeVisible();
    await expect(dialog.getByText(/un cop gravada/)).toBeVisible();
  });

  test('cancel·lar el dialog de gravar no canvia l\'estat', async ({ page }) => {
    await page.getByRole('button', { name: 'Gravar selecció' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Cancel·lar' }).click();
    await expect(dialog).not.toBeVisible();
    await expect(page.getByRole('button', { name: 'Gravar selecció' })).toBeVisible();
  });

  // DESTRUCTIU — elimina una selecció i comprova que el llistat es redueix
  test('eliminar una selecció la treu del llistat i reordena prioritats', async ({ page }) => {
    const initialCount = await page.locator('h3').count();
    expect(initialCount).toBeGreaterThan(1);

    await page.getByRole('button', { name: 'Eliminar' }).first().click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Eliminar' }).click();
    await expect(dialog).not.toBeVisible();

    await expect(page.locator('h3')).toHaveCount(initialCount - 1);
    // Després de l'eliminació encara queda almenys una prioritat #1
    await expect(page.getByText('#1').first()).toBeVisible();
  });

  // DESTRUCTIU — ha de ser l'últim test: deixa l'estudiant en estat committed
  test('gravar la selecció amaga els botons d\'eliminar i de gravar', async ({ page }) => {
    await page.getByRole('button', { name: 'Gravar selecció' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Gravar', exact: true }).click();
    await expect(dialog).not.toBeVisible();

    await expect(page.getByRole('button', { name: 'Gravar selecció' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: 'Eliminar' })).toHaveCount(0);
  });
});

// ─── Estudiant amb seleccions JA gravades ────────────────────────────────────

test.describe('Student: Selecció ja gravada (committed)', () => {
  test.use({
    storageState: 'tests/.auth/student-committed.json',
  });

  test.beforeEach(async ({ page }) => {
    await page.goto('/my-proposals');
    await expect(page.getByRole('heading', { name: 'Propostes seleccionades' })).toBeVisible();
  });

  test('mostra les seleccions sense botó "Eliminar" i amb "Gravar selecció" desactivat', async ({ page }) => {
    await expect(page.locator('h3').first()).toBeVisible();
    // El botó "Eliminar" desapareix completament
    await expect(page.getByRole('button', { name: 'Eliminar' })).toHaveCount(0);
    // "Gravar selecció" ja no és un <button>, ara és un <span> desactivat
    await expect(page.getByRole('button', { name: 'Gravar selecció' })).toHaveCount(0);
    await expect(page.locator('span').filter({ hasText: 'Gravar selecció' })).toBeVisible();
  });

  test('"Crear proposta" apareix com a <span> desactivat (no clicable)', async ({ page }) => {
    await expect(page.locator('span').filter({ hasText: 'Crear proposta' })).toBeVisible();
    // No hi ha cap enllaç actiu cap a /proposals/new
    await expect(page.locator('a[href="/proposals/new"]')).toHaveCount(0);
  });
});
