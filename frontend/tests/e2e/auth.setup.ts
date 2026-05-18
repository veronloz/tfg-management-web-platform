import { test as setup, expect } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const authDir = path.join(__dirname, '../.auth');

async function loginAs(page: any, email: string, authFile: string) {
  await page.goto('/login');
  await page.getByPlaceholder('Correu electrònic').fill(email);
  await page.getByPlaceholder('Contrasenya').fill('Password1');
  await page.getByRole('button', { name: 'Inicia sessió' }).click();
  await page.waitForURL('/');
  await expect(page.getByRole('button', { name: 'Tanca sessió' })).toBeVisible();
  await page.context().storageState({ path: authFile });
}

setup('authenticate as coordinator', async ({ page }) => {
  await loginAs(page, 'coord@autonoma.cat', path.join(authDir, 'coordinator.json'));
});

setup('authenticate as professor', async ({ page }) => {
  await loginAs(page, 'pablo@autonoma.cat', path.join(authDir, 'professor.json'));
});

// Used for select-proposal and create-proposal tests (clean state: no proposals, no selections)
setup('authenticate as student (clean)', async ({ page }) => {
  await loginAs(
    page,
    'student_no_proposal_without_selection@autonoma.cat',
    path.join(authDir, 'student.json'),
  );
});

// Used for proposals.spec.ts (student with a PENDING proposal)
setup('authenticate as student (with proposal)', async ({ page }) => {
  await loginAs(
    page,
    'student_pending_proposal@autonoma.cat',
    path.join(authDir, 'student-with-proposal.json'),
  );
});

// Used for commitment.spec.ts — student with selections, NOT yet committed
setup('authenticate as student (with selection, not committed)', async ({ page }) => {
  await loginAs(
    page,
    'student_no_proposal_with_selection@autonoma.cat',
    path.join(authDir, 'student-with-selection.json'),
  );
});

// Used for commitment.spec.ts — student whose selections are already committed
setup('authenticate as student (committed)', async ({ page }) => {
  await loginAs(
    page,
    'student_committed_selection@autonoma.cat',
    path.join(authDir, 'student-committed.json'),
  );
});
