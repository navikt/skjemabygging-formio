import { expect, test } from '../../fixtures/test';
import { downloadApplication, expectSummaryGroup, nextStep, saveAndContinue, visitForm } from '../../helpers/form';

test.describe('Checkbox', () => {
  test.describe('Display', () => {
    test('renders checkboxes with descriptions, extended descriptions, and read-only states', async ({ page }) => {
      await visitForm(page, '/fyllut/checkbox/visning?sub=paper');

      const normal = page.getByRole('checkbox', { name: 'Avkryssingsboks (valgfritt)', exact: true });
      await expect(normal).toBeVisible();
      await expect(normal).toBeEnabled();
      await expect(normal).not.toBeChecked();

      await expect(
        page.getByRole('checkbox', { name: 'Avkryssingsboks med beskrivelse (valgfritt)', exact: true }),
      ).toBeVisible();
      await expect(page.getByText('Dette er en beskrivelse', { exact: true })).toBeVisible();

      const extendedDescription = page.getByText('Dette er utvidet beskrivelse', { exact: true });
      await expect(extendedDescription).toBeHidden();
      await page.getByRole('button', { name: 'mer', exact: true }).click();
      await expect(extendedDescription).toBeVisible();

      const readOnlyUnchecked = page.getByRole('checkbox', { name: 'Låst avkryssingsboks', exact: true });
      await expect(readOnlyUnchecked).not.toBeChecked();
      await readOnlyUnchecked.click();
      await expect(readOnlyUnchecked).not.toBeChecked();

      const readOnlyChecked = page.getByRole('checkbox', { name: 'Låst avkryssingsboks avkrysset', exact: true });
      await expect(readOnlyChecked).toBeChecked();
      await readOnlyChecked.click();
      await expect(readOnlyChecked).toBeChecked();
    });
  });

  test.describe('Validation', () => {
    test('requires only the required checkbox and moves focus from the error link', async ({ page }) => {
      await visitForm(page, '/fyllut/checkbox/validering?sub=paper');

      const required = page.getByRole('checkbox', { name: 'Avkryssingsboks påkrevd', exact: true });
      const optional = page.getByRole('checkbox', { name: 'Avkryssingsboks ikke påkrevd (valgfritt)', exact: true });
      await expect(optional).toBeVisible();

      const error = 'Du må fylle ut: Avkryssingsboks påkrevd';
      await nextStep(page);
      await expect(page.getByText(error, { exact: true })).toHaveCount(2);
      await expect(page.getByText('Du må fylle ut: Avkryssingsboks ikke påkrevd', { exact: true })).toHaveCount(0);

      await page.getByRole('link', { name: error, exact: true }).click();
      await expect(page.getByRole('group', { name: 'Avkryssingsboks påkrevd', exact: true })).toBeFocused();

      await required.check();
      await expect(page.getByText(error, { exact: true })).toHaveCount(0);
    });
  });

  test.describe('Form', () => {
    test('shows only checked checkboxes in the summary and downloads the submitted booleans', async ({ page }) => {
      await visitForm(page, '/fyllut/checkbox?sub=paper');
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Visning', exact: true })).toBeVisible();
      await page.getByRole('checkbox', { name: 'Avkryssingsboks (valgfritt)', exact: true }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Validering', exact: true })).toBeVisible();
      await page.getByRole('checkbox', { name: 'Avkryssingsboks påkrevd', exact: true }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Visning', [
        { label: 'Avkryssingsboks', value: 'Ja' },
        { label: 'Låst avkryssingsboks avkrysset', value: 'Ja' },
      ]);
      await expectSummaryGroup(page, 'Validering', [{ label: 'Avkryssingsboks påkrevd', value: 'Ja' }]);

      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Skjemaet er ikke sendt ennå', exact: true })).toBeVisible();
      const { formPath, data } = await downloadApplication(page);
      expect(formPath).toBe('checkbox');
      expect(data).toMatchObject({
        avkryssingsboks: true,
        lastAvkryssingsboksAvkrysset: true,
        avkryssingsboksPakrevd: true,
      });
    });

    test('hydrates saved checkbox states from a digital draft and sends updated booleans on save', async ({ page }) => {
      await visitForm(page, '/fyllut/checkbox/visning?sub=digital&innsendingsId=a1c4e9b2-7d3f-4a8e-9c12-3b5d6e7f8a01');

      await expect(page.getByRole('checkbox', { name: 'Avkryssingsboks (valgfritt)', exact: true })).toBeChecked();
      const withDescription = page.getByRole('checkbox', {
        name: 'Avkryssingsboks med beskrivelse (valgfritt)',
        exact: true,
      });
      await expect(withDescription).not.toBeChecked();
      await expect(page.getByRole('checkbox', { name: 'Låst avkryssingsboks', exact: true })).not.toBeChecked();
      await expect(page.getByRole('checkbox', { name: 'Låst avkryssingsboks avkrysset', exact: true })).toBeChecked();

      await withDescription.check();
      const draftUpdate = page.waitForRequest(
        (request) => request.method() === 'PUT' && request.url().includes('/fyllut/api/send-inn/soknad'),
      );
      await saveAndContinue(page);
      const request = await draftUpdate;
      expect(request.postDataJSON().submission.data).toMatchObject({
        avkryssingsboks: true,
        avkryssingsboksMedBeskrivelse: true,
        lastAvkryssingsboks: false,
        lastAvkryssingsboksAvkrysset: true,
        avkryssingsboksPakrevd: true,
        avkryssingsboksIkkePakrevd: false,
      });
    });
  });

  test.describe('Translation', () => {
    test('translates label, description, and extended description', async ({ page }) => {
      await visitForm(page, '/fyllut/checkbox/visning?sub=paper&lang=en');

      await expect(
        page.getByRole('checkbox', { name: 'Avkryssingsboks med beskrivelse (en) (optional)', exact: true }),
      ).toBeVisible();
      await expect(page.getByText('Dette er en beskrivelse (en)', { exact: true })).toBeVisible();
      await page.getByRole('button', { name: 'mer (en)', exact: true }).click();
      await expect(page.getByText('Dette er utvidet beskrivelse (en)', { exact: true })).toBeVisible();
    });
  });
});
