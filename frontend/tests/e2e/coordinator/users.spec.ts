import { test, expect } from '@playwright/test';

test.describe('Coordinator: Registered Students', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/registered-students');
    await expect(page.getByText('Registered Students')).toBeVisible();
  });

  test('mostra la taula amb les capçaleres correctes', async ({ page }) => {
    await expect(page.getByRole('columnheader', { name: 'NIU' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Name' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Email' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Mention' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Status' })).toBeVisible();
  });

  test('mostra estudiants en el filtre "All"', async ({ page }) => {
    await page.getByRole('button', { name: 'All' }).click();
    const rows = page.getByRole('row').filter({ hasNotText: /NIU/ });
    await expect(rows.first()).toBeVisible();
  });

  test('filtre "Assigned" mostra estudiants assignats', async ({ page }) => {
    await page.getByRole('button', { name: 'Assigned' }).click();
    await expect(page.getByText('Assigned').first()).toBeVisible();
  });

  test('filtre "Without proposal" mostra estudiants sense proposta', async ({ page }) => {
    await page.getByRole('button', { name: 'Without proposal' }).click();
    await expect(page.getByText('Without proposal').first()).toBeVisible();
  });
});

test.describe('Coordinator: Registered Professors', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/registered-professors');
    await expect(page.getByText('Registered Professors')).toBeVisible();
  });

  test('mostra la taula de professors', async ({ page }) => {
    await expect(page.getByRole('columnheader', { name: 'Name' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Email' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Mentions' })).toBeVisible();
  });

  test('botó "Editar" obre el dialog de mencions', async ({ page }) => {
    await page.getByRole('button', { name: 'Editar' }).first().click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('checkbox').first()).toBeVisible();
  });

  test('guardar mencions tanca el dialog', async ({ page }) => {
    await page.getByRole('button', { name: 'Editar' }).first().click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    await dialog.getByRole('button', { name: 'Guardar' }).click();
    await expect(dialog).not.toBeVisible();
  });

  test('cancel·lar tanca el dialog sense canvis', async ({ page }) => {
    await page.getByRole('button', { name: 'Editar' }).first().click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    await dialog.getByRole('button', { name: 'Cancelar' }).click();
    await expect(dialog).not.toBeVisible();
  });
});
