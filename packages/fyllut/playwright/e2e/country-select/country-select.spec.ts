import { expect, test } from '../../fixtures/test';
import { downloadApplication, expectSummaryGroup, nextStep, visitForm } from '../../helpers/form';

test.describe('CountrySelect', () => {
  test.describe('Display', () => {
    test('renders combobox, supports selection, shows description, and excludes Norway when ignoreNorway is set', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/countryselect/visning?sub=paper');

      const combobox = page.getByRole('combobox', { name: 'Velg land', exact: true });
      await expect(combobox).toBeVisible();
      await expect(combobox).toBeEnabled();

      await combobox.fill('Norg');
      await page.getByRole('option', { name: 'Norge', exact: true }).click();
      await combobox.click();
      await expect(page.getByRole('option', { name: 'Norge', exact: true })).toHaveAttribute('aria-selected', 'true');
      await combobox.press('Escape');

      const described = page.getByRole('combobox', { name: 'Velg land med beskrivelse', exact: true });
      await expect(described).toHaveAccessibleDescription('Dette er en beskrivelse');
      await expect(page.getByText('Dette er en beskrivelse', { exact: true })).toBeVisible();

      const withoutNorway = page.getByRole('combobox', { name: 'Velg land uten Norge', exact: true });
      await withoutNorway.fill('Norg');
      await expect(page.getByRole('option', { name: 'Norge', exact: true })).toHaveCount(0);
    });
  });

  test.describe('Validation', () => {
    test('requires only the required country select and clears error after selection', async ({ page }) => {
      await visitForm(page, '/fyllut/countryselect/validering?sub=paper');
      const requiredError = 'Du må fylle ut: Land påkrevd';

      await nextStep(page);
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(2);
      await expect(page.getByText('Du må fylle ut: Land ikke påkrevd', { exact: true })).toHaveCount(0);

      await page.getByRole('link', { name: requiredError, exact: true }).click();
      const required = page.getByRole('combobox', { name: 'Land påkrevd', exact: true });
      await expect(required).toBeFocused();
      await required.fill('Norg');
      await page.getByRole('option', { name: 'Norge', exact: true }).click();
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(0);
    });
  });

  test.describe('Form', () => {
    test('fills out the form, shows countries in the summary, and downloads submitted values', async ({ page }) => {
      await visitForm(page, '/fyllut/countryselect?sub=paper');
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Visning', exact: true })).toBeVisible();
      await page.getByRole('combobox', { name: 'Velg land', exact: true }).fill('Norg');
      await page.getByRole('option', { name: 'Norge', exact: true }).click();
      await page.getByRole('combobox', { name: 'Velg land med beskrivelse', exact: true }).fill('Norg');
      await page.getByRole('option', { name: 'Norge', exact: true }).click();
      await page.getByRole('combobox', { name: 'Velg land uten Norge', exact: true }).fill('Sver');
      await page.getByRole('option', { name: 'Sverige', exact: true }).click();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Validering', exact: true })).toBeVisible();
      await page.getByRole('combobox', { name: 'Land påkrevd', exact: true }).fill('Norg');
      await page.getByRole('option', { name: 'Norge', exact: true }).click();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Visning', [
        { label: 'Velg land', value: 'Norge' },
        { label: 'Velg land med beskrivelse', value: 'Norge' },
        { label: 'Velg land uten Norge', value: 'Sverige' },
      ]);
      await expectSummaryGroup(page, 'Validering', [{ label: 'Land påkrevd', value: 'Norge' }]);

      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Skjemaet er ikke sendt ennå', exact: true })).toBeVisible();
      const { formPath, data } = await downloadApplication(page);
      expect(formPath).toBe('countryselect');
      expect(data).toMatchObject({
        velgland: { label: 'Norge', value: 'NO' },
        velglandmedbeskrivelse: { label: 'Norge', value: 'NO' },
        velglandutennorge: { label: 'Sverige', value: 'SE' },
        landpakrevd: { label: 'Norge', value: 'NO' },
      });
    });
  });

  test.describe('Translation', () => {
    test('translates label and description', async ({ page }) => {
      await visitForm(page, '/fyllut/countryselect/visning?sub=paper&lang=en');
      await expect(page.getByRole('combobox', { name: 'Velg land (en)', exact: true })).toBeVisible();
      await expect(
        page.getByRole('combobox', { name: 'Velg land med beskrivelse (en)', exact: true }),
      ).toHaveAccessibleDescription('Dette er en beskrivelse (en)');
    });
  });
});
