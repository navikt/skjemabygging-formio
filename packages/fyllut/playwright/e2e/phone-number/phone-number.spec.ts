import { expect, test } from '../../fixtures/test';
import { downloadApplication, expectSummaryGroup, nextStep, showAllSteps, visitForm } from '../../helpers/form';

test.describe('PhoneNumber', () => {
  test.describe('Display', () => {
    test('renders plain phone input and area code selector, preserving selection across steps', async ({ page }) => {
      await visitForm(page, '/fyllut/phonenumber/visning?sub=paper');

      const plain = page.getByRole('textbox', { name: 'Telefonnummer', exact: true });
      await expect(plain).toBeVisible();
      await expect(plain).toBeEnabled();

      const areaCode = page.getByRole('combobox', { name: 'Landskode', exact: true });
      const withAreaCode = page.getByRole('textbox', { name: 'Telefonnummer med landkode', exact: true });
      await expect(areaCode).toBeVisible();
      await expect(areaCode).toHaveValue('+47');
      await expect(areaCode.getByRole('option', { name: '+47 Norge' })).toHaveCount(1);

      await plain.fill('12345678');
      await areaCode.selectOption('+46');
      await withAreaCode.fill('12345678');
      await expect(areaCode).toHaveValue('+46');

      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Validering', exact: true })).toBeVisible();
      await page.getByRole('button', { name: 'Forrige steg', exact: true }).click();

      await expect(page.getByRole('heading', { name: 'Visning', exact: true })).toBeVisible();
      await expect(areaCode).toHaveValue('+46');
      await expect(withAreaCode).toHaveValue('12345678');
    });

    test('renders phone number labels inside and outside a datagrid', async ({ page }) => {
      await visitForm(page, '/fyllut/phonenumber/telefonnummerOgDatagrid?sub=paper');

      await expect(page.getByText('Telefonnummer utenfor datagrid (valgfritt)', { exact: true })).toBeVisible();
      await page.getByRole('button', { name: 'Legg til', exact: true }).click();
      await expect(page.getByText('Telefonnummer inni datagrid (valgfritt)', { exact: true })).toHaveCount(2);
    });
  });

  test.describe('Validation', () => {
    test('validates required, digits-only, and 8-digit Norwegian phone number with accessible error link', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/phonenumber/validering?sub=paper');

      const required = page.getByRole('textbox', { name: 'Telefonnummer påkrevd', exact: true });
      const requiredWithCode = page.getByRole('textbox', { name: 'Telefonnummer landkode påkrevd', exact: true });
      const requiredError = 'Du må fylle ut: Telefonnummer påkrevd';
      const digitsOnlyError = 'Telefonnummer påkrevd kan bare inneholde tall';
      const lengthError = 'Telefonnummer landkode påkrevd må ha 8 siffer';

      await nextStep(page);
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(2);
      await expect(page.getByText('Du må fylle ut: Telefonnummer ikke påkrevd', { exact: true })).toHaveCount(0);

      await page.getByRole('link', { name: requiredError, exact: true }).click();
      await expect(required).toBeFocused();
      await required.fill('sdfd2');
      await nextStep(page);
      await expect(page.getByText(digitsOnlyError, { exact: true })).toHaveCount(2);

      await required.fill('12345678');
      await expect(page.getByText(digitsOnlyError, { exact: true })).toHaveCount(0);

      await requiredWithCode.fill('1234');
      await nextStep(page);
      await expect(page.getByText(lengthError, { exact: true })).toHaveCount(2);
      await expect(requiredWithCode).toHaveAttribute('aria-invalid', 'true');
      await expect(requiredWithCode).toHaveAccessibleDescription(lengthError);

      await page.getByRole('link', { name: lengthError, exact: true }).click();
      await expect(requiredWithCode).toBeFocused();
      await requiredWithCode.fill('12345678');
      await expect(page.getByText(lengthError, { exact: true })).toHaveCount(0);
    });

    test('removes validation error when conditional phone number is hidden', async ({ page }) => {
      await visitForm(page, '/fyllut/phonenumber/valideringAvSkjultTelefonnummer?sub=paper');
      const error = 'Du må fylle ut: Skjult telefonnummer';

      await nextStep(page);
      await expect(page.getByRole('link', { name: error, exact: true })).toBeVisible();

      await page.getByRole('checkbox', { name: /Har ikke telefonnummer/ }).check();
      await expect(page.getByRole('link', { name: error, exact: true })).toHaveCount(0);
    });
  });

  test.describe('Form', () => {
    test('formats +47 numbers, keeps non-Norwegian numbers unformatted, omits untouched optional field, and downloads values', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/phonenumber?sub=paper');
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Visning', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Telefonnummer', exact: true }).fill('12345678');
      await page.getByRole('combobox', { name: 'Landskode', exact: true }).selectOption('+48');
      await page.getByRole('textbox', { name: 'Telefonnummer med landkode', exact: true }).fill('12345678');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Validering', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Telefonnummer påkrevd', exact: true }).fill('11223344');
      await page.getByRole('textbox', { name: 'Telefonnummer landkode påkrevd', exact: true }).fill('87654321');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Telefonnummer og datagrid', exact: true })).toBeVisible();
      await nextStep(page);

      await expect(
        page.getByRole('heading', { name: 'Validering av skjult telefonnummer', exact: true }),
      ).toBeVisible();
      await page.getByRole('checkbox', { name: /Har ikke telefonnummer/ }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Visning', [
        { label: 'Telefonnummer', value: '12345678' },
        { label: 'Telefonnummer med landkode', value: '+48 12345678' },
      ]);
      const validationGroup = page
        .getByTestId('form-summary-panel')
        .filter({ has: page.getByRole('heading', { level: 3, name: 'Validering', exact: true }) });
      await expect(validationGroup.getByRole('term')).toHaveCount(2);
      await expectSummaryGroup(page, 'Validering', [
        { label: 'Telefonnummer påkrevd', value: '11223344' },
        { label: 'Telefonnummer landkode påkrevd', value: '+47 87 65 43 21' },
      ]);

      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Skjemaet er ikke sendt ennå', exact: true })).toBeVisible();
      const { formPath, data } = await downloadApplication(page);
      expect(formPath).toBe('phonenumber');
      expect(data).toMatchObject({
        telefonnummer: '12345678',
        telefonnummermedlandkode: { areaCode: '+48', number: '12345678' },
        telefonnummerpakrevd: '11223344',
        telefonnummerlandkodepakrevd: { areaCode: '+47', number: '87654321' },
      });
    });

    test('formats +47 area code with spacing on direct jump to summary', async ({ page }) => {
      await visitForm(page, '/fyllut/phonenumber/visning?sub=paper');
      await page.getByRole('textbox', { name: 'Telefonnummer', exact: true }).fill('12345678');
      await page.getByRole('textbox', { name: 'Telefonnummer med landkode', exact: true }).fill('12345678');

      await showAllSteps(page);
      await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
      await expectSummaryGroup(page, 'Visning', [
        { label: 'Telefonnummer', value: '12345678' },
        { label: 'Telefonnummer med landkode', value: '+47 12 34 56 78' },
      ]);
    });
  });

  test.describe('Translation', () => {
    test('translates phone number labels', async ({ page }) => {
      await visitForm(page, '/fyllut/phonenumber/visning?sub=paper&lang=en');
      await expect(page.getByRole('textbox', { name: 'Telefonnummer (en)', exact: true })).toBeVisible();
      await expect(page.getByRole('textbox', { name: 'Telefonnummer med landkode (en)', exact: true })).toBeVisible();
    });
  });
});
