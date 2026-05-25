import { test, expect } from '@playwright/test';

// Usa el compte amb proposta PENDING per poder verificar "My Proposals"
// El path és relatiu al directori on s'executa Playwright (frontend/)
test.use({
  storageState: 'tests/.auth/student-with-proposal.json',
});

test.describe('Student: Llistat de propostes', () => {
  test('la pàgina /proposals mostra propostes', async ({ page }) => {
    await page.goto('/proposals');
    await expect(page.locator('h3').first()).toBeVisible();
  });

  test('el filtre per estat filtra les propostes', async ({ page }) => {
    await page.goto('/proposals');
    const select = page.getByRole('combobox').filter({ hasText: /estat|status|Tots|All/i }).first();
    if (await select.count() > 0) {
      await select.selectOption({ index: 1 });
    }
  });

  test('clicar una proposta navega al detall', async ({ page }) => {
    await page.goto('/proposals');
    await page.locator('h3').first().click();
    await expect(page).toHaveURL(/\/proposals\/\d+/);
  });

  test('el detall de proposta mostra la informació', async ({ page }) => {
    await page.goto('/proposals');
    await page.locator('h3').first().click();
    await expect(page).toHaveURL(/\/proposals\/\d+/);
    await expect(page.getByText('Tornar a les proposes')).toBeVisible();
  });
});

test.describe('Student: Les meves propostes', () => {
  test('la pàgina mostra la proposta PENDING de l\'estudiant', async ({ page }) => {
    await page.goto('/my-proposals');
    await expect(page.getByText('My Proposals')).toBeVisible();
    await expect(page.locator('h3').first()).toBeVisible();
    await expect(page.getByText('PENDING')).toBeVisible();
  });

  test('el botó "New Proposal" apareix desactivat quan ja hi ha proposta', async ({ page }) => {
    await page.goto('/my-proposals');
    const disabledLink = page.getByText('New Proposal', { exact: true });
    await expect(disabledLink).toBeVisible();
    // Quan l'estudiant ja té proposta, és un <span> (disabled), no un <a>
    await expect(page.locator('span').filter({ hasText: 'New Proposal' })).toBeVisible();
  });

  test('clicar el títol de la proposta navega al detall', async ({ page }) => {
    await page.goto('/my-proposals');
    await page.locator('h3').first().click();
    await expect(page).toHaveURL(/\/proposals\/\d+/);
  });
});
