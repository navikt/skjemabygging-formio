import { expect, test } from '../../fixtures/test';
import { downloadApplication, expectSummaryGroup, nextStep, saveAndContinue, visitForm } from '../../helpers/form';

test.describe('Radio', () => {
  test.describe('Display', () => {
    test('renders radio groups, group description, extended description, and option descriptions', async ({ page }) => {
      await visitForm(page, '/fyllut/radio/visning?sub=paper');

      const radioGroup = page.getByRole('radiogroup', { name: 'Radio', exact: true });
      await expect(radioGroup.getByRole('radio', { name: 'NRK P1', exact: true })).toBeVisible();
      await expect(radioGroup.getByRole('radio', { name: 'NRK P2', exact: true })).toBeVisible();

      const withDescription = page.getByRole('radiogroup', { name: /^Radio med beskrivelse/ });
      await expect(withDescription.getByText('Beskrivelse', { exact: true })).toBeVisible();
      await expect(withDescription.getByRole('radio', { name: 'NRK P3', exact: true })).toBeVisible();
      await expect(withDescription.getByRole('radio', { name: 'NRK P13', exact: true })).toBeVisible();

      const extendedDescription = page.getByText('Utvidet beskrivelse', { exact: true });
      await expect(extendedDescription).toBeHidden();
      await page.getByRole('button', { name: 'mer', exact: true }).click();
      await expect(extendedDescription).toBeVisible();

      await visitForm(page, '/fyllut/radio/data?sub=paper');
      const withOptionDescriptions = page.getByRole('radiogroup', {
        name: 'Radioknapper med beskrivelse',
        exact: true,
      });
      await expect(withOptionDescriptions.getByRole('radio', { name: 'Ja', exact: true })).toHaveAccessibleDescription(
        'Positivt svar',
      );
      await expect(withOptionDescriptions.getByRole('radio', { name: 'Nei', exact: true })).toHaveAccessibleDescription(
        'Negativt svar',
      );
      await expect(
        withOptionDescriptions.getByRole('radio', { name: 'Kanskje', exact: true }),
      ).toHaveAccessibleDescription('Nølende svar');
    });
  });

  test.describe('Validation', () => {
    test('requires only the required radio group and moves focus from the error link', async ({ page }) => {
      await visitForm(page, '/fyllut/radio/validering?sub=paper');

      const required = page.getByRole('radiogroup', { name: 'Radioknapper påkrevd', exact: true });
      await expect(
        page.getByRole('radiogroup', { name: 'Radioknapper ikke påkrevd (valgfritt)', exact: true }),
      ).toBeVisible();

      const error = 'Du må fylle ut: Radioknapper påkrevd';
      await nextStep(page);
      await expect(page.getByText(error, { exact: true })).toHaveCount(2);
      await expect(page.getByText('Du må fylle ut: Radioknapper ikke påkrevd', { exact: true })).toHaveCount(0);

      await page.getByRole('link', { name: error, exact: true }).click();
      await expect(required).toBeFocused();

      await required.getByRole('radio', { name: 'Ja', exact: true }).check();
      await expect(page.getByText(error, { exact: true })).toHaveCount(0);
    });
  });

  test.describe('Form', () => {
    test('fills out the form, displays selected options in the summary, and downloads submitted values', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/radio?sub=paper');
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Visning', exact: true })).toBeVisible();
      await page.getByRole('radio', { name: 'NRK P1', exact: true }).check();
      await page.getByRole('radio', { name: 'NRK P13', exact: true }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Data', exact: true })).toBeVisible();
      await page.getByRole('radio', { name: /Kanskje/ }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Validering', exact: true })).toBeVisible();
      await page
        .getByRole('radiogroup', { name: 'Radioknapper påkrevd', exact: true })
        .getByRole('radio', { name: 'Ja', exact: true })
        .check();
      await page
        .getByRole('radiogroup', { name: 'Radioknapper ikke påkrevd (valgfritt)', exact: true })
        .getByRole('radio', { name: 'Nei', exact: true })
        .check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Visning', [
        { label: 'Radio', value: 'NRK P1' },
        { label: 'Radio med beskrivelse', value: 'NRK P13' },
      ]);
      await expectSummaryGroup(page, 'Data', [{ label: 'Radioknapper med beskrivelse', value: 'Kanskje' }]);
      await expectSummaryGroup(page, 'Validering', [
        { label: 'Radioknapper påkrevd', value: 'Ja' },
        { label: 'Radioknapper ikke påkrevd', value: 'Nei' },
      ]);

      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Skjemaet er ikke sendt ennå', exact: true })).toBeVisible();
      const { formPath, data } = await downloadApplication(page);
      expect(formPath).toBe('radio');
      expect(data).toMatchObject({
        radio: 'nrkp1',
        radioMedBeskrivelse: 'nrkp13',
        radioknapperMedBeskrivelse: 'kanskje',
        radioknapperPakrevd: 'ja',
        radioknapperIkkePakrevd: 'nei',
      });
    });

    test('hydrates saved selections from a digital draft and sends updated values on save', async ({ page }) => {
      await visitForm(page, '/fyllut/radio/visning?sub=digital&innsendingsId=b2d5f0c3-8e4a-4b9f-ad23-4c6e7f8a9b02');

      await expect(page.getByRole('radio', { name: 'NRK P2', exact: true })).toBeChecked();
      await expect(page.getByRole('radio', { name: 'NRK P13', exact: true })).toBeChecked();

      await page.getByRole('radio', { name: 'NRK P1', exact: true }).check();
      const draftUpdate = page.waitForRequest(
        (request) => request.method() === 'PUT' && request.url().includes('/fyllut/api/send-inn/soknad'),
      );
      await saveAndContinue(page);
      const request = await draftUpdate;
      expect(request.postDataJSON().submission.data).toMatchObject({
        radio: 'nrkp1',
        radioMedBeskrivelse: 'nrkp13',
        radioknapperMedBeskrivelse: 'nei',
        radioknapperPakrevd: 'ja',
      });
    });
  });

  test.describe('Translation', () => {
    test('translates labels, group descriptions, and option labels and descriptions', async ({ page }) => {
      await visitForm(page, '/fyllut/radio/visning?sub=paper&lang=en');

      const withDescription = page.getByRole('radiogroup', { name: /^Radio med beskrivelse \(en\)/ });
      await expect(withDescription.getByText('Beskrivelse (en)', { exact: true })).toBeVisible();
      await expect(withDescription.getByRole('radio', { name: 'NRK P3 (en)', exact: true })).toBeVisible();
      await page.getByRole('button', { name: 'mer (en)', exact: true }).click();
      await expect(page.getByText('Utvidet beskrivelse (en)', { exact: true })).toBeVisible();

      await visitForm(page, '/fyllut/radio/data?sub=paper&lang=en');
      const withOptionDescriptions = page.getByRole('radiogroup', {
        name: 'Radioknapper med beskrivelse (en)',
        exact: true,
      });
      await expect(withOptionDescriptions.getByRole('radio', { name: 'Yes', exact: true })).toHaveAccessibleDescription(
        'Positivt svar (en)',
      );
      await expect(withOptionDescriptions.getByRole('radio', { name: 'No', exact: true })).toHaveAccessibleDescription(
        'Negativt svar (en)',
      );
      await expect(
        withOptionDescriptions.getByRole('radio', { name: 'Kanskje (en)', exact: true }),
      ).toHaveAccessibleDescription('Nølende svar (en)');
    });
  });
});
