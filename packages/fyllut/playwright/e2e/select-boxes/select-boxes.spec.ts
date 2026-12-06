import { expect, test } from '../../fixtures/test';
import { downloadApplication, expectSummaryGroup, nextStep, saveAndContinue, visitForm } from '../../helpers/form';

test.describe('SelectBoxes', () => {
  test.describe('Display', () => {
    test('renders options, group descriptions, option descriptions, extended descriptions, and default values', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/selectboxes/visning?sub=paper');

      const alt1 = page.getByRole('checkbox', { name: 'Alternativ 1', exact: true });
      const alt2 = page.getByRole('checkbox', { name: 'Alternativ 2', exact: true });
      await expect(alt1).not.toBeChecked();
      await alt1.check();
      await expect(alt1).toBeChecked();
      await expect(alt2).not.toBeChecked();

      const withDescription = page.getByRole('group', { name: /^Flervalg med beskrivelse/ });
      await expect(withDescription.getByText('Dette er en beskrivelse', { exact: true })).toBeVisible();
      await expect(page.getByText('Beskrivelse for valg med info', { exact: true })).toBeVisible();

      const extendedDescription = page.getByText('Dette er tilleggsbeskrivelse', { exact: true });
      await expect(extendedDescription).toBeHidden();
      await page.getByRole('button', { name: 'Mer informasjon', exact: true }).click();
      await expect(extendedDescription).toBeVisible();

      await visitForm(page, '/fyllut/selectboxes/validering?sub=paper');
      const withDefault = page.getByRole('group', { name: 'Flervalg med standardverdi', exact: true });
      await expect(withDefault.getByRole('checkbox', { name: 'Valg 1', exact: true })).toBeChecked();
      await expect(withDefault.getByRole('checkbox', { name: 'Valg 2', exact: true })).not.toBeChecked();
    });
  });

  test.describe('Validation', () => {
    test('requires only the required select-boxes group and moves focus from the error link', async ({ page }) => {
      await visitForm(page, '/fyllut/selectboxes/validering?sub=paper');

      const required = page.getByRole('group', { name: 'Flervalg påkrevd', exact: true });
      await expect(page.getByRole('group', { name: 'Flervalg ikke påkrevd (valgfritt)', exact: true })).toBeVisible();

      const error = 'Du må fylle ut: Flervalg påkrevd';
      await nextStep(page);
      await expect(page.getByText(error, { exact: true })).toHaveCount(2);
      await expect(page.getByText('Du må fylle ut: Flervalg ikke påkrevd', { exact: true })).toHaveCount(0);

      await page.getByRole('link', { name: error, exact: true }).click();
      await expect(required).toBeFocused();

      await required.getByRole('checkbox', { name: 'Valg 1', exact: true }).check();
      await expect(page.getByText(error, { exact: true })).toHaveCount(0);
    });
  });

  test.describe('Form', () => {
    test('fills out the form, shows selected choices in the summary, and downloads submitted objects', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/selectboxes?sub=paper');
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Visning', exact: true })).toBeVisible();
      await page.getByRole('checkbox', { name: 'Alternativ 1', exact: true }).check();
      await page.getByRole('checkbox', { name: 'Alternativ 2', exact: true }).check();
      await page.getByRole('checkbox', { name: 'Valg A', exact: true }).check();
      await page.getByRole('checkbox', { name: /Valg med info/ }).check();
      await page.getByRole('checkbox', { name: 'Alternativ X', exact: true }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Validering', exact: true })).toBeVisible();
      await page
        .getByRole('group', { name: 'Flervalg påkrevd', exact: true })
        .getByRole('checkbox', { name: 'Valg 2', exact: true })
        .check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Visning', [
        { label: 'Velg alternativer', value: 'Alternativ 1' },
        { label: 'Flervalg med beskrivelse', value: 'Valg A' },
        { label: 'Flervalg med verdi-beskrivelser', value: 'Valg med info' },
        { label: 'Flervalg med tilleggsbeskrivelse', value: 'Alternativ X' },
      ]);
      await expect(page.getByText('Alternativ 2', { exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Validering', [
        { label: 'Flervalg påkrevd', value: 'Valg 2' },
        { label: 'Flervalg med standardverdi', value: 'Valg 1' },
      ]);

      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Skjemaet er ikke sendt ennå', exact: true })).toBeVisible();
      const { formPath, data } = await downloadApplication(page);
      expect(formPath).toBe('selectboxes');
      expect(data).toMatchObject({
        velgAlternativer: { alt1: true, alt2: true },
        flervalgMedBeskrivelse: { valgA: true, valgB: false },
        flervalgMedVerdiBeskrivelser: { info: true, noinfo: false },
        flervalgMedTilleggsbeskrivelse: { altX: true, altY: false },
        flervalgPakrevd: { v1: false, v2: true },
        flervalgMedStandardverdi: { v1: true, v2: false },
      });
    });

    test('hydrates saved choices from a digital draft and sends exact boolean maps on save', async ({ page }) => {
      await visitForm(
        page,
        '/fyllut/selectboxes/visning?sub=digital&innsendingsId=c3e6a1d4-9f5b-4c0a-be34-5d7f8a9b0c03',
      );

      await expect(page.getByRole('checkbox', { name: 'Alternativ 1', exact: true })).not.toBeChecked();
      await expect(page.getByRole('checkbox', { name: 'Alternativ 2', exact: true })).toBeChecked();
      await expect(page.getByRole('checkbox', { name: 'Valg A', exact: true })).toBeChecked();
      await expect(page.getByRole('checkbox', { name: 'Valg B', exact: true })).toBeChecked();

      await page.getByRole('checkbox', { name: 'Alternativ 1', exact: true }).check();
      await page.getByRole('checkbox', { name: 'Valg B', exact: true }).uncheck();

      const draftUpdate = page.waitForRequest(
        (request) => request.method() === 'PUT' && request.url().includes('/fyllut/api/send-inn/soknad'),
      );
      await saveAndContinue(page);
      const request = await draftUpdate;
      expect(request.postDataJSON().submission.data).toMatchObject({
        velgAlternativer: { alt1: true, alt2: true },
        flervalgMedBeskrivelse: { valgA: true, valgB: false },
        flervalgMedVerdiBeskrivelser: { info: true, noinfo: false },
        flervalgMedTilleggsbeskrivelse: { altX: false, altY: true },
      });
    });
  });

  test.describe('Translation', () => {
    test('translates labels, group descriptions, option descriptions, and extended descriptions', async ({ page }) => {
      await visitForm(page, '/fyllut/selectboxes/visning?sub=paper&lang=en');

      const withDescription = page.getByRole('group', { name: /^Flervalg med beskrivelse \(en\)/ });
      await expect(withDescription.getByText('Dette er en beskrivelse (en)', { exact: true })).toBeVisible();
      await expect(withDescription.getByRole('checkbox', { name: 'Valg A (en)', exact: true })).toBeVisible();
      await expect(page.getByText('Beskrivelse for valg med info (en)', { exact: true })).toBeVisible();

      await page.getByRole('button', { name: 'Mer informasjon (en)', exact: true }).click();
      await expect(page.getByText('Dette er tilleggsbeskrivelse (en)', { exact: true })).toBeVisible();
    });
  });
});
