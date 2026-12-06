import { expect, test } from '../../fixtures/test';
import { nextStep, visitForm } from '../../helpers/form';

test.describe('AddressValidity', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(new Date('2025-06-01T12:00:00Z'));
    await visitForm(page, '/fyllut/addressvalidity/standard?sub=paper');
  });

  test('renders valid-from and optional valid-to fields with descriptions and accepts valid dates', async ({
    page,
  }) => {
    const validFrom = page.getByRole('textbox', { name: 'Gyldig fra (dd.mm.åååå)', exact: true });
    const validTo = page.getByRole('textbox', { name: 'Gyldig til (dd.mm.åååå) (valgfritt)', exact: true });

    await expect(validFrom).toBeVisible();
    await expect(validFrom).toHaveAccessibleDescription(/Fra hvilken dato skal denne adressen brukes\?/);
    await expect(validTo).toBeVisible();
    await expect(validTo).toHaveAccessibleDescription(/Du velger selv hvor lenge adressen skal være gyldig/);

    await validFrom.fill('01.06.2025');
    await validTo.fill('01.12.2025');
    await expect(validFrom).toHaveValue('01.06.2025');
    await expect(validTo).toHaveValue('01.12.2025');
  });

  test('requires valid-from and leaves valid-to optional', async ({ page }) => {
    await nextStep(page);
    await expect(page.getByText('Du må fylle ut: Gyldig fra (dd.mm.åååå)', { exact: true })).toHaveCount(2);

    await page.getByRole('textbox', { name: 'Gyldig fra (dd.mm.åååå)', exact: true }).fill('01.06.2025');
    await nextStep(page);
    await expect(page.getByText('Du må fylle ut: Gyldig til (dd.mm.åååå)', { exact: true })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
  });
});
