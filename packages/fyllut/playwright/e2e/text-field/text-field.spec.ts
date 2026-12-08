import { expect, test } from '@test';
import { downloadApplication, expectSummaryGroup, nextStep, visitForm } from '../../helpers/form';

test.describe('TextField', () => {
  test.describe('Display', () => {
    test('shows descriptions, extended descriptions, autocomplete, and spellcheck attributes', async ({ page }) => {
      await visitForm(page, '/fyllut/textfield/visning?sub=paper');

      await expect(page.getByRole('textbox', { name: 'Tekstfelt', exact: true })).toBeEnabled();

      await expect(
        page.getByRole('textbox', { name: 'Tekstfelt med beskrivelse', exact: true }),
      ).toHaveAccessibleDescription('Dette er en beskrivelse');
      const extendedDescription = page.getByText('Dette er utvidet beskrivelse', { exact: true });
      await expect(extendedDescription).toBeHidden();
      await page.getByRole('button', { name: 'mer', exact: true }).click();
      await expect(extendedDescription).toBeVisible();

      const withAttributes = page.getByRole('textbox', { name: 'Tekstfelt med egenskaper', exact: true });
      await expect(withAttributes).toHaveAttribute('autocomplete', 'name');
      await expect(withAttributes).toHaveAttribute('spellcheck', 'true');
    });
  });

  test.describe('Data', () => {
    test('calculates a read-only value from other text fields', async ({ page }) => {
      await visitForm(page, '/fyllut/textfield/data?sub=paper');

      const calculated = page.getByRole('textbox', { name: 'Tekstfelt A+B', exact: true });
      await expect(calculated).toHaveAttribute('readonly');

      await page.getByRole('textbox', { name: 'Tekstfelt A', exact: true }).fill('Hei-');
      await expect(calculated).toHaveValue('Hei-');
      await page.getByRole('textbox', { name: 'Tekstfelt B', exact: true }).fill('verden');
      await expect(calculated).toHaveValue('Hei-verden');
    });
  });

  test.describe('Validation', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/textfield/validering?sub=paper');
    });

    test('requires only required text fields and moves focus from the error link', async ({ page }) => {
      const required = page.getByRole('textbox', { name: 'Tekstfelt påkrevd', exact: true });
      await expect(
        page.getByRole('textbox', { name: 'Tekstfelt ikke påkrevd (valgfritt)', exact: true }),
      ).toBeVisible();

      const error = 'Du må fylle ut: Tekstfelt påkrevd';
      await nextStep(page);
      await expect(page.getByText(error, { exact: true })).toHaveCount(2);
      await expect(page.getByText('Du må fylle ut: Tekstfelt ikke påkrevd', { exact: true })).toHaveCount(0);

      await page.getByRole('link', { name: error, exact: true }).click();
      await expect(required).toBeFocused();
      await required.fill('Gyldig verdi');
      await expect(page.getByText(error, { exact: true })).toHaveCount(0);
    });

    test('enforces digits-only, minimum length, and maximum length rules', async ({ page }) => {
      const digitsField = page.getByRole('textbox', { name: 'Tekstfelt kun siffer', exact: true });
      const lengthField = page.getByRole('textbox', { name: 'Tekstfelt min og max lengde', exact: true });

      const digitsError = 'Tekstfelt kun siffer kan bare inneholde tall';
      const minError = 'Tekstfelt min og max lengde må ha minst 3 tegn';
      const maxError = 'Tekstfelt min og max lengde kan ikke ha mer enn 6 tegn';

      await digitsField.fill('12a');
      await lengthField.fill('ab');
      await nextStep(page);
      await expect(page.getByText(digitsError, { exact: true })).toHaveCount(2);
      await expect(page.getByText(minError, { exact: true })).toHaveCount(2);

      await lengthField.fill('abcdefg');
      await nextStep(page);
      await expect(page.getByText(maxError, { exact: true })).toHaveCount(2);

      await digitsField.fill('12345');
      await lengthField.fill('abcd');
      await expect(page.getByText(digitsError, { exact: true })).toHaveCount(0);
      await expect(page.getByText(maxError, { exact: true })).toHaveCount(0);
    });
  });

  test.describe('Form', () => {
    test('fills out the form, omits focused empty optional fields, and downloads submitted values', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/textfield?sub=paper');
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Visning', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Tekstfelt', exact: true }).fill('Verdi 1');
      await page.getByRole('textbox', { name: 'Tekstfelt med beskrivelse', exact: true }).fill('Verdi 2');
      await page.getByRole('textbox', { name: 'Tekstfelt med egenskaper', exact: true }).fill('Ola Nordmann');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Data', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Tekstfelt A', exact: true }).fill('Foo');
      await page.getByRole('textbox', { name: 'Tekstfelt B', exact: true }).fill('Bar');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Validering', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Tekstfelt påkrevd', exact: true }).fill('Påkrevd');
      // Regression: focusing and leaving an optional text field empty must not store "".
      const optional = page.getByRole('textbox', { name: 'Tekstfelt ikke påkrevd (valgfritt)', exact: true });
      await optional.focus();
      await optional.blur();
      await page.getByRole('textbox', { name: 'Tekstfelt kun siffer', exact: true }).fill('123');
      await page.getByRole('textbox', { name: 'Tekstfelt min og max lengde', exact: true }).fill('abcd');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Visning', [
        { label: 'Tekstfelt', value: 'Verdi 1' },
        { label: 'Tekstfelt med beskrivelse', value: 'Verdi 2' },
        { label: 'Tekstfelt med egenskaper', value: 'Ola Nordmann' },
      ]);
      await expectSummaryGroup(page, 'Data', [
        { label: 'Tekstfelt A', value: 'Foo' },
        { label: 'Tekstfelt B', value: 'Bar' },
        { label: 'Tekstfelt A+B', value: 'FooBar' },
      ]);
      await expectSummaryGroup(page, 'Validering', [
        { label: 'Tekstfelt påkrevd', value: 'Påkrevd' },
        { label: 'Tekstfelt kun siffer', value: '123' },
        { label: 'Tekstfelt min og max lengde', value: 'abcd' },
      ]);

      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Skjemaet er ikke sendt ennå', exact: true })).toBeVisible();
      const { formPath, data } = await downloadApplication(page);
      expect(formPath).toBe('textfield');
      expect(data).toMatchObject({
        tekstfelt: 'Verdi 1',
        tekstfeltMedBeskrivelse: 'Verdi 2',
        tekstfeltMedEgenskaper: 'Ola Nordmann',
        textFielda: 'Foo',
        textFieldb: 'Bar',
        textFieldab: 'FooBar',
        tekstfeltPakrevd: 'Påkrevd',
        tekstfeltKunSiffer: '123',
        tekstfeltMinOgMaxLengde: 'abcd',
      });
      expect(data).not.toHaveProperty('tekstfeltIkkePakrevd');
    });
  });

  test.describe('Translation', () => {
    test('translates label, description, and extended description', async ({ page }) => {
      await visitForm(page, '/fyllut/textfield/visning?sub=paper&lang=en');

      await expect(
        page.getByRole('textbox', { name: 'Tekstfelt med beskrivelse (en)', exact: true }),
      ).toHaveAccessibleDescription('Dette er en beskrivelse (en)');
      await page.getByRole('button', { name: 'mer (en)', exact: true }).click();
      await expect(page.getByText('Dette er utvidet beskrivelse (en)', { exact: true })).toBeVisible();
    });
  });
});
