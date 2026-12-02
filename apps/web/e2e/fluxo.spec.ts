import { expect, test } from '@playwright/test';

test('abre a charada do dia e revela a resposta', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Charada de hoje' })).toBeVisible();
  await page.getByRole('link', { name: 'Decifrar' }).click();
  await page.getByRole('button', { name: 'Dicas' }).click();
  await page.getByRole('button', { name: 'Ver a resposta' }).click();
  await expect(page.getByText('Essa era')).toBeVisible();
});
