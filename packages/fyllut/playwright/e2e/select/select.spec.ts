import { expect, test } from '@test';
import {
  downloadApplication,
  editSummaryGroup,
  expectSummaryGroup,
  nextStep,
  previousStep,
  showAllSteps,
  visitForm,
} from '../../helpers/form';

test.describe('Select', () => {
  test.describe('Display', () => {
    test('supports combobox filtering, description, default values, and non-editable read-only select', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/select/visning?sub=paper');

      const combobox = page.getByRole('combobox', { name: 'Velg alternativ', exact: true });
      await combobox.click();
      await combobox.fill('Alternativ 2');
      await page.getByRole('listbox').getByRole('option', { name: 'Alternativ 2', exact: true }).click();
      await combobox.click();
      await expect(
        page.getByRole('listbox').getByRole('option', { name: 'Alternativ 2', exact: true }),
      ).toHaveAttribute('aria-selected', 'true');
      await combobox.press('Escape');

      const withDescription = page.getByRole('combobox', {
        name: 'Velg alternativ med beskrivelse',
        exact: true,
      });
      await expect(withDescription).toHaveAccessibleDescription('Dette er en beskrivelse');
      await expect(page.getByText('Dette er en beskrivelse', { exact: true })).toBeVisible();

      const withDefault = page.getByRole('combobox', { name: 'Nedtrekksmeny med standardverdi', exact: true });
      await withDefault.click();
      await expect(
        page.getByRole('listbox').getByRole('option', { name: 'Alternativ 2', exact: true }),
      ).toHaveAttribute('aria-selected', 'true');

      const readOnly = page.getByRole('combobox', { name: /Låst alternativ/ });
      await expect(readOnly).toHaveValue('alt1');
      await readOnly.focus();
      await expect(readOnly).toBeFocused();
      await readOnly.selectOption('alt2');
      await expect(readOnly).toHaveValue('alt1');
    });

    test('renders legacy select widgets and preserves selections when navigating back', async ({ page }) => {
      await visitForm(page, '/fyllut/select/eldreSelect?sub=paper');

      const oldSelect = page.getByRole('combobox', { name: 'Nedtrekksmeny gammel type', exact: true });
      const choicesJs = page.getByRole('combobox', { name: 'Land (ChoiceJS)', exact: true });
      const html5 = page.getByRole('combobox', { name: 'Sfære (HTML5)', exact: true });

      await expect(html5).toHaveValue('0.00');
      await oldSelect.selectOption('love');
      await choicesJs.selectOption('norge');
      await html5.selectOption('-1.25');

      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Validering', exact: true })).toBeVisible();
      await previousStep(page);

      await expect(oldSelect).toHaveValue('love');
      await expect(choicesJs).toHaveValue('norge');
      await expect(html5).toHaveValue('-1.25');
    });
  });

  test.describe('Validation', () => {
    test('requires only the required select and moves focus from the error link', async ({ page }) => {
      await visitForm(page, '/fyllut/select/validering?sub=paper');

      const required = page.getByRole('combobox', { name: 'Alternativ påkrevd', exact: true });
      await expect(
        page.getByRole('combobox', { name: 'Alternativ ikke påkrevd (valgfritt)', exact: true }),
      ).toBeVisible();

      const error = 'Du må fylle ut: Alternativ påkrevd';
      await nextStep(page);
      await expect(page.getByText(error, { exact: true })).toHaveCount(2);
      await expect(page.getByText('Du må fylle ut: Alternativ ikke påkrevd', { exact: true })).toHaveCount(0);

      await page.getByRole('link', { name: error, exact: true }).click();
      await expect(required).toBeFocused();

      await required.click();
      await page.getByRole('option', { name: 'Alternativ 1', exact: true }).click();
      await expect(page.getByText(error, { exact: true })).toHaveCount(0);
    });
  });

  test.describe('Form', () => {
    test('fills out the form, shows selected options in the summary, and downloads submitted values', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/select?sub=paper');
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Visning', exact: true })).toBeVisible();
      await page.getByRole('combobox', { name: 'Velg alternativ', exact: true }).click();
      await page.getByRole('listbox').getByRole('option', { name: 'Alternativ 1', exact: true }).click();
      await page.getByRole('combobox', { name: 'Velg alternativ med beskrivelse', exact: true }).click();
      await page.getByRole('listbox').getByRole('option', { name: 'Alternativ 3', exact: true }).click();
      await page.getByRole('combobox', { name: 'Nedtrekksmeny med standardverdi', exact: true }).click();
      await page.getByRole('listbox').getByRole('option', { name: 'Alternativ 3', exact: true }).click();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Eldre select', exact: true })).toBeVisible();
      await page.getByRole('combobox', { name: 'Nedtrekksmeny gammel type', exact: true }).selectOption('ape');
      await page.getByRole('combobox', { name: 'Land (ChoiceJS)', exact: true }).selectOption('sverige');
      await page.getByRole('combobox', { name: 'Sfære (HTML5)', exact: true }).selectOption('1.25');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Validering', exact: true })).toBeVisible();
      await page.getByRole('combobox', { name: 'Alternativ påkrevd', exact: true }).click();
      await page.getByRole('listbox').getByRole('option', { name: 'Alternativ 2', exact: true }).click();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Visning', [
        { label: 'Velg alternativ', value: 'Alternativ 1' },
        { label: 'Velg alternativ med beskrivelse', value: 'Alternativ 3' },
        { label: 'Nedtrekksmeny med standardverdi', value: 'Alternativ 3' },
        { label: 'Låst alternativ', value: 'Alternativ 1' },
      ]);
      await expectSummaryGroup(page, 'Eldre select', [
        { label: 'Nedtrekksmeny gammel type', value: 'Ape' },
        { label: 'Land (ChoiceJS)', value: 'Sverige' },
        { label: 'Sfære (HTML5)', value: '1,25' },
      ]);
      await expectSummaryGroup(page, 'Validering', [{ label: 'Alternativ påkrevd', value: 'Alternativ 2' }]);

      await editSummaryGroup(page, 'Visning');
      const withDefault = page.getByRole('combobox', { name: 'Nedtrekksmeny med standardverdi', exact: true });
      await withDefault.click();
      await expect(
        page.getByRole('listbox').getByRole('option', { name: 'Alternativ 3', exact: true }),
      ).toHaveAttribute('aria-selected', 'true');
      await withDefault.press('Escape');
      await showAllSteps(page);
      await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();

      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Skjemaet er ikke sendt ennå', exact: true })).toBeVisible();
      const { formPath, data } = await downloadApplication(page);
      expect(formPath).toBe('select');
      expect(data).toMatchObject({
        velgAlternativ: { label: 'Alternativ 1', value: 'alt1' },
        velgAlternativMedBeskrivelse: { label: 'Alternativ 3', value: 'alt3' },
        nedtrekksmenyMedStandardverdi: { label: 'Alternativ 3', value: 'alt3' },
        lastAlternativ: { label: 'Alternativ 1', value: 'alt1' },
        nedtrekksmenyGammelType: { label: 'Ape', value: 'ape' },
        landChoiceJs: { label: 'Sverige', value: 'sverige' },
        sfareHtml5: { label: '1,25', value: '1.25' },
        alternativPakrevd: { label: 'Alternativ 2', value: 'alt2' },
      });
    });
  });

  test.describe('Translation', () => {
    test('translates labels, descriptions, and options', async ({ page }) => {
      await visitForm(page, '/fyllut/select/visning?sub=paper&lang=en');

      const withDescription = page.getByRole('combobox', {
        name: 'Velg alternativ med beskrivelse (en)',
        exact: true,
      });
      await expect(withDescription).toHaveAccessibleDescription('Dette er en beskrivelse (en)');
      await withDescription.click();
      await expect(
        page.getByRole('listbox').getByRole('option', { name: 'Alternativ 1 (en)', exact: true }),
      ).toBeVisible();
    });
  });
});
