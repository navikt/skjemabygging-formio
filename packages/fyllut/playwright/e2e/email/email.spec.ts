import { expect, test } from '../../fixtures/test';
import { downloadApplication, expectSummaryGroup, nextStep, visitForm } from '../../helpers/form';

test.describe('Email', () => {
  test.describe('Display', () => {
    test('sets autocomplete to email and shows description', async ({ page }) => {
      await visitForm(page, '/fyllut/email/visning?sub=paper');

      const field = page.getByRole('textbox', { name: 'E-post', exact: true });
      await expect(field).toBeVisible();
      await expect(field).toBeEnabled();
      await expect(field).toBeEditable();
      await expect(field).toHaveAttribute('autocomplete', 'email');

      const described = page.getByRole('textbox', { name: 'E-post med beskrivelse', exact: true });
      await expect(described).toHaveAccessibleDescription('Dette er en beskrivelse');
      await expect(page.getByText('Dette er en beskrivelse', { exact: true })).toBeVisible();
    });
  });

  test.describe('Validation', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/email/validering?sub=paper');
    });

    test('requires only the required email and moves focus from the error link', async ({ page }) => {
      const required = page.getByRole('textbox', { name: 'E-post påkrevd', exact: true });
      const requiredError = 'Du må fylle ut: E-post påkrevd';

      await nextStep(page);
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(2);
      await expect(page.getByText('Du må fylle ut: E-post ikke påkrevd', { exact: true })).toHaveCount(0);

      await page.getByRole('link', { name: requiredError, exact: true }).click();
      await expect(required).toBeFocused();
      await required.fill('test@nav.no');
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(0);
    });

    test('rejects invalid email formats and moves focus from the error link', async ({ page }) => {
      const optional = page.getByRole('textbox', { name: 'E-post ikke påkrevd (valgfritt)', exact: true });
      const error = 'E-post ikke påkrevd må være en gyldig epost-adresse (for eksempel navn@eksempel.no)';

      await optional.fill('ugyldig-epost');
      await nextStep(page);
      await expect(page.getByText(error, { exact: true })).toHaveCount(2);

      await page.getByRole('link', { name: error, exact: true }).click();
      await expect(optional).toBeFocused();
      await optional.fill('test@mail');
      await nextStep(page);
      await expect(page.getByText(error, { exact: true })).toHaveCount(2);

      await optional.fill('test@nav.no');
      await expect(page.getByText(error, { exact: true })).toHaveCount(0);
    });
  });

  test.describe('Form', () => {
    test('fills out the form, preserves trimmed values when editing from summary, and downloads submitted values', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/email?sub=paper');
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Visning', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'E-post', exact: true }).fill(' test@mail.no   ');
      await page.getByRole('textbox', { name: 'E-post med beskrivelse', exact: true }).fill('test@nav.no');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Validering', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'E-post påkrevd', exact: true }).fill('required@nav.no');
      await page.getByRole('textbox', { name: 'E-post ikke påkrevd (valgfritt)', exact: true }).fill('optional@nav.no');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Visning', [
        { label: 'E-post', value: 'test@mail.no' },
        { label: 'E-post med beskrivelse', value: 'test@nav.no' },
      ]);
      await expectSummaryGroup(page, 'Validering', [
        { label: 'E-post påkrevd', value: 'required@nav.no' },
        { label: 'E-post ikke påkrevd', value: 'optional@nav.no' },
      ]);

      await page
        .getByTestId('form-summary-panel')
        .filter({ has: page.getByRole('heading', { level: 3, name: 'Visning', exact: true }) })
        .getByRole('link', { name: /Endre svar/ })
        .click();
      await expect(page.getByRole('textbox', { name: 'E-post', exact: true })).toHaveValue('test@mail.no');

      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Validering', exact: true })).toBeVisible();
      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();

      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Skjemaet er ikke sendt ennå', exact: true })).toBeVisible();
      const { formPath, data } = await downloadApplication(page);
      expect(formPath).toBe('email');
      expect(data).toMatchObject({
        epost: 'test@mail.no',
        epostmedbeskrivelse: 'test@nav.no',
        epostpakrevd: 'required@nav.no',
        epostikkepakrevd: 'optional@nav.no',
      });
    });
  });

  test.describe('Translation', () => {
    test('translates label and description', async ({ page }) => {
      await visitForm(page, '/fyllut/email/visning?sub=paper&lang=en');
      await expect(
        page.getByRole('textbox', { name: 'E-post med beskrivelse (en)', exact: true }),
      ).toHaveAccessibleDescription('Dette er en beskrivelse (en)');
      await expect(page.getByText('Dette er en beskrivelse (en)', { exact: true })).toBeVisible();
    });
  });
});
