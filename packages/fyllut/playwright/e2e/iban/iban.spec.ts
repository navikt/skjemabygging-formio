import { expect, test } from '@test';
import { downloadApplication, expectSummaryGroup, nextStep, visitForm } from '../../helpers/form';

test.describe('IBAN', () => {
  test.describe('Display', () => {
    test('renders interactable IBAN field and description', async ({ page }) => {
      await visitForm(page, '/fyllut/iban/visning?sub=paper');

      const field = page.getByRole('textbox', { name: 'IBAN', exact: true });
      await expect(field).toBeVisible();
      await expect(field).toBeEnabled();
      await expect(field).toBeEditable();

      const described = page.getByRole('textbox', { name: 'IBAN med beskrivelse', exact: true });
      await expect(described).toHaveAccessibleDescription('Dette er en beskrivelse');
      await expect(page.getByText('Dette er en beskrivelse', { exact: true })).toBeVisible();
    });

    test('formats the IBAN when the field loses focus', async ({ page }) => {
      await visitForm(page, '/fyllut/iban/visning?sub=paper');

      const field = page.getByRole('textbox', { name: 'IBAN', exact: true });
      await field.fill('NO9386011117947');
      await expect(field).toHaveValue('NO9386011117947');
      await field.blur();
      await expect(field).toHaveValue('NO93 8601 1117 947');
    });
  });

  test.describe('Validation', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/iban/validering?sub=paper');
    });

    test('requires only the required IBAN and moves focus from the error link', async ({ page }) => {
      const required = page.getByRole('textbox', { name: 'IBAN påkrevd', exact: true });
      const requiredError = 'Du må fylle ut: IBAN påkrevd';

      await nextStep(page);
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(2);
      await expect(page.getByText('Du må fylle ut: IBAN ikke påkrevd', { exact: true })).toHaveCount(0);

      await page.getByRole('link', { name: requiredError, exact: true }).click();
      await expect(required).toBeFocused();
      await required.fill('NO9386011117947');
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(0);
    });

    test('rejects invalid country code, length, and checksum', async ({ page }) => {
      const optional = page.getByRole('textbox', { name: 'IBAN ikke påkrevd (valgfritt)', exact: true });

      const wrongCountry = 'Oppgitt IBAN inneholder ugyldig landkode (to store bokstaver i starten av IBAN-koden)';
      await optional.fill('AB04RABO8424598490');
      await nextStep(page);
      await expect(page.getByText(wrongCountry, { exact: true })).toHaveCount(2);

      const wrongLength = 'Oppgitt IBAN har feil lengde.';
      await optional.fill('NO1234');
      await nextStep(page);
      await expect(page.getByText(wrongLength, { exact: true })).toHaveCount(2);

      await optional.fill('NL04RABO84245984901');
      await nextStep(page);
      await expect(page.getByText(wrongLength, { exact: true })).toHaveCount(2);

      const badChecksum = 'Oppgitt IBAN er ugyldig. Sjekk at du har tastet riktig.';
      await optional.fill('NL04RABO8424598491');
      await nextStep(page);
      await expect(page.getByText(badChecksum, { exact: true })).toHaveCount(2);

      await page.getByRole('link', { name: badChecksum, exact: true }).click();
      await expect(optional).toBeFocused();
      await optional.fill('NO9386011117947');
      await expect(page.getByText(badChecksum, { exact: true })).toHaveCount(0);
    });
  });

  test.describe('Form', () => {
    test('fills out the form, formats IBANs in the summary, and downloads submitted values', async ({ page }) => {
      await visitForm(page, '/fyllut/iban?sub=paper');
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Visning', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'IBAN', exact: true }).fill('NO9386011117947');
      await page.getByRole('textbox', { name: 'IBAN med beskrivelse', exact: true }).fill('NL04RABO8424598490');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Validering', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'IBAN påkrevd', exact: true }).fill('NO9386011117947');
      await page.getByRole('textbox', { name: 'IBAN ikke påkrevd (valgfritt)', exact: true }).fill('NO9386011117947');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Visning', [
        { label: 'IBAN', value: 'NO93 8601 1117 947' },
        { label: 'IBAN med beskrivelse', value: 'NL04 RABO 8424 5984 90' },
      ]);
      await expectSummaryGroup(page, 'Validering', [
        { label: 'IBAN påkrevd', value: 'NO93 8601 1117 947' },
        { label: 'IBAN ikke påkrevd', value: 'NO93 8601 1117 947' },
      ]);

      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Skjemaet er ikke sendt ennå', exact: true })).toBeVisible();
      const { formPath, data } = await downloadApplication(page);
      expect(formPath).toBe('iban');
      expect(data).toMatchObject({
        iban: 'NO9386011117947',
        ibanmedbeskrivelse: 'NL04RABO8424598490',
        ibanpakrevd: 'NO9386011117947',
        ibanikkepakrevd: 'NO9386011117947',
      });
    });
  });

  test.describe('Translation', () => {
    test('translates label and description', async ({ page }) => {
      await visitForm(page, '/fyllut/iban/visning?sub=paper&lang=en');
      await expect(
        page.getByRole('textbox', { name: 'IBAN med beskrivelse (en)', exact: true }),
      ).toHaveAccessibleDescription('Dette er en beskrivelse (en)');
      await expect(page.getByText('Dette er en beskrivelse (en)', { exact: true })).toBeVisible();
    });
  });
});
