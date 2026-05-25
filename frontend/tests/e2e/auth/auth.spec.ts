import { test, expect } from '@playwright/test';

test.describe('Login', () => {
  test('login correcto com a STUDENT redirigeix a /', async ({ page }) => {
    await page.goto('/login');
    await page.getByPlaceholder('Correu electrònic').fill(
      'student_pending_proposal@autonoma.cat',
    );
    await page.getByPlaceholder('Contrasenya').fill('Password1');
    await page.getByRole('button', { name: 'Inicia sessió' }).click();
    await page.waitForURL('/');
    await expect(page.getByRole('button', { name: 'Tanca sessió' })).toBeVisible();
  });

  test('login correcto com a PROFESSOR redirigeix a /', async ({ page }) => {
    await page.goto('/login');
    await page.getByPlaceholder('Correu electrònic').fill('pablo@autonoma.cat');
    await page.getByPlaceholder('Contrasenya').fill('Password1');
    await page.getByRole('button', { name: 'Inicia sessió' }).click();
    await page.waitForURL('/');
    await expect(page.getByRole('button', { name: 'Tanca sessió' })).toBeVisible();
  });

  test('login correcto com a COORDINATOR redirigeix a /', async ({ page }) => {
    await page.goto('/login');
    await page.getByPlaceholder('Correu electrònic').fill('coord@autonoma.cat');
    await page.getByPlaceholder('Contrasenya').fill('Password1');
    await page.getByRole('button', { name: 'Inicia sessió' }).click();
    await page.waitForURL('/');
    await expect(page.getByRole('button', { name: 'Tanca sessió' })).toBeVisible();
  });

  test('credencials incorrectes mostren error', async ({ page }) => {
    await page.goto('/login');
    await page.getByPlaceholder('Correu electrònic').fill('nobody@autonoma.cat');
    await page.getByPlaceholder('Contrasenya').fill('wrongpassword');
    await page.getByRole('button', { name: 'Inicia sessió' }).click();
    // El backend retorna { error: 'Invalid credentials' }
    await expect(page.getByText('Invalid credentials')).toBeVisible();
    await expect(page).toHaveURL('/login');
  });

  test('usuari autenticat que visita /login és redirigit a /', async ({ page }) => {
    await page.goto('/login');
    await page.getByPlaceholder('Correu electrònic').fill('coord@autonoma.cat');
    await page.getByPlaceholder('Contrasenya').fill('Password1');
    await page.getByRole('button', { name: 'Inicia sessió' }).click();
    await page.waitForURL('/');
    await page.goto('/login');
    await expect(page).toHaveURL('/');
  });

  test('ruta protegida sense sessió redirigeix a /login', async ({ page }) => {
    await page.goto('/proposals');
    await expect(page).toHaveURL('/login');
  });

  test('ruta de rol incorrecte redirigeix a /', async ({ page }) => {
    await page.goto('/login');
    await page.getByPlaceholder('Correu electrònic').fill('pablo@autonoma.cat');
    await page.getByPlaceholder('Contrasenya').fill('Password1');
    await page.getByRole('button', { name: 'Inicia sessió' }).click();
    await page.waitForURL('/');
    await page.goto('/pending-proposals');
    await expect(page).toHaveURL('/');
  });

  test('logout neteja la sessió i redirigeix a /login', async ({ page }) => {
    await page.goto('/login');
    await page.getByPlaceholder('Correu electrònic').fill('coord@autonoma.cat');
    await page.getByPlaceholder('Contrasenya').fill('Password1');
    await page.getByRole('button', { name: 'Inicia sessió' }).click();
    await page.waitForURL('/');
    await page.getByRole('button', { name: 'Tanca sessió' }).click();
    await expect(page).toHaveURL('/login');
    await expect(page.getByRole('button', { name: 'Tanca sessió' })).not.toBeVisible();
  });
});
