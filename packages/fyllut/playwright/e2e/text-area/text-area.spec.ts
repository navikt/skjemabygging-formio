import { expect, test } from '../../fixtures/test';
import { downloadApplication, expectSummaryGroup, nextStep, visitForm } from '../../helpers/form';

test.describe('TextArea', () => {
  test.describe('Display', () => {
    test('renders textareas including fixed-height mode, description, and extended description', async ({ page }) => {
      await visitForm(page, '/fyllut/textarea/visning?sub=paper');

      await expect(page.getByRole('textbox', { name: 'Tekstområde', exact: true })).toBeEnabled();
      await expect(page.getByRole('textbox', { name: 'Tekstområde fast høyde', exact: true })).toBeEnabled();

      const withDescription = page.getByRole('textbox', { name: 'Tekstområde med beskrivelse', exact: true });
      await expect(withDescription).toHaveAccessibleDescription('Dette er en beskrivelse');
      await expect(page.getByText('Dette er en beskrivelse', { exact: true })).toBeVisible();

      const extendedDescription = page.getByText('Dette er utvidet beskrivelse', { exact: true });
      await expect(extendedDescription).toBeHidden();
      await page.getByRole('button', { name: 'mer', exact: true }).click();
      await expect(extendedDescription).toBeVisible();
    });
  });

  test.describe('Validation', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/textarea/validering?sub=paper');
    });

    test('requires only the required textarea and moves focus from the error link', async ({ page }) => {
      const required = page.getByRole('textbox', { name: 'Tekstområde påkrevd', exact: true });
      await expect(
        page.getByRole('textbox', { name: 'Tekstområde ikke påkrevd (valgfritt)', exact: true }),
      ).toBeVisible();

      const error = 'Du må fylle ut: Tekstområde påkrevd';
      await nextStep(page);
      await expect(page.getByText(error, { exact: true })).toHaveCount(2);
      await expect(page.getByText('Du må fylle ut: Tekstområde ikke påkrevd', { exact: true })).toHaveCount(0);

      await page.getByRole('link', { name: error, exact: true }).click();
      await expect(required).toBeFocused();
      await required.fill('Gyldig tekst');
      await expect(page.getByText(error, { exact: true })).toHaveCount(0);
    });

    test('enforces minimum and maximum length', async ({ page }) => {
      const field = page.getByRole('textbox', { name: 'Tekstområde min og max', exact: true });
      const minError = 'Tekstområde min og max må ha minst 3 tegn';
      const maxError = 'Tekstområde min og max kan ikke ha mer enn 10 tegn';

      await field.fill('ab');
      await nextStep(page);
      await expect(page.getByText(minError, { exact: true })).toHaveCount(2);

      await field.fill('12345678901');
      await nextStep(page);
      await expect(page.getByText(maxError, { exact: true })).toHaveCount(2);

      await field.fill('12345');
      await expect(page.getByText(minError, { exact: true })).toHaveCount(0);
      await expect(page.getByText(maxError, { exact: true })).toHaveCount(0);
    });
  });

  test.describe('Form', () => {
    test('fills out the form, omits focused empty optional fields, and downloads submitted values', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/textarea?sub=paper');
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Visning', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Tekstområde', exact: true }).fill('Første tekst');
      await page.getByRole('textbox', { name: 'Tekstområde med beskrivelse', exact: true }).fill('Andre tekst');
      await page.getByRole('textbox', { name: 'Tekstområde fast høyde', exact: true }).fill('Tredje tekst');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Validering', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Tekstområde påkrevd', exact: true }).fill('Påkrevd tekst');
      // Regression: focusing and leaving an optional textarea empty must not store "".
      const optional = page.getByRole('textbox', { name: 'Tekstområde ikke påkrevd (valgfritt)', exact: true });
      await optional.focus();
      await optional.blur();
      await page.getByRole('textbox', { name: 'Tekstområde min og max', exact: true }).fill('12345');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Visning', [
        { label: 'Tekstområde', value: 'Første tekst' },
        { label: 'Tekstområde med beskrivelse', value: 'Andre tekst' },
        { label: 'Tekstområde fast høyde', value: 'Tredje tekst' },
      ]);
      await expectSummaryGroup(page, 'Validering', [
        { label: 'Tekstområde påkrevd', value: 'Påkrevd tekst' },
        { label: 'Tekstområde min og max', value: '12345' },
      ]);

      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Skjemaet er ikke sendt ennå', exact: true })).toBeVisible();
      const { formPath, data } = await downloadApplication(page);
      expect(formPath).toBe('textarea');
      expect(data).toMatchObject({
        tekstomrade: 'Første tekst',
        tekstomradeMedBeskrivelse: 'Andre tekst',
        tekstomradeFastHoyde: 'Tredje tekst',
        tekstomradePakrevd: 'Påkrevd tekst',
        tekstomradeMinOgMax: '12345',
      });
      expect(data).not.toHaveProperty('tekstomradeIkkePakrevd');
    });
  });

  test.describe('Translation', () => {
    test('translates label, description, and extended description', async ({ page }) => {
      await visitForm(page, '/fyllut/textarea/visning?sub=paper&lang=en');

      await expect(
        page.getByRole('textbox', { name: 'Tekstområde med beskrivelse (en)', exact: true }),
      ).toHaveAccessibleDescription('Dette er en beskrivelse (en)');
      await page.getByRole('button', { name: 'mer (en)', exact: true }).click();
      await expect(page.getByText('Dette er utvidet beskrivelse (en)', { exact: true })).toBeVisible();
    });
  });
});
