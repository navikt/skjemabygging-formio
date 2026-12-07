import type { Page } from '@playwright/test';
import { expect, test } from '../../fixtures/test';
import { nextStep, visitForm } from '../../helpers/form';

const UNIT_SELECT_LABEL = 'Velg hvilken Nav-enhet som skal motta innsendingen';

const goToPostalInstructions = async (page: Page) => {
  await nextStep(page);
  await page.getByRole('textbox', { name: 'Tekstfelt' }).fill('test');
  await nextStep(page);
  await page.getByRole('button', { name: 'Instruksjoner for innsending' }).click();
};

test.describe('NAV unit selection', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/fyllut/api/enhetsliste', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { enhetNr: '002', navn: 'NAV Ytelse', type: 'YTA' },
          { enhetNr: '001', navn: 'NAV Arbeid', type: 'ALS' },
        ]),
      }),
    );
  });

  test('requires a filtered NAV unit and includes it in the cover-page request', async ({ page }) => {
    await visitForm(page, '/fyllut/navunitselection?sub=paper');
    await goToPostalInstructions(page);

    await expect(page.getByRole('heading', { name: '1. Last ned skjema' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '2. Skriv ut og signér skjemaet' })).toBeVisible();
    await expect(page.getByText('Du må signere til slutt i skjemaet.')).toBeVisible();
    await expect(page.getByRole('heading', { name: '3. Send utskrift til Nav i posten' })).toBeVisible();
    await expect(
      page.getByText(
        'Første side i skjema må legges øverst i innsendingen. Den inneholder informasjon om hvilken adresse du skal sende dokumentene til.',
      ),
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: /Legg ved/ })).toHaveCount(0);

    const downloadButton = page.getByRole('button', { name: 'Last ned skjema', exact: true });
    await expect(downloadButton).toBeVisible();

    const unitSelect = page.getByRole('combobox', { name: UNIT_SELECT_LABEL });
    await expect(unitSelect).toHaveValue('');
    await expect(unitSelect.getByRole('option')).toHaveCount(2);

    await downloadButton.click();
    await expect(page.getByText('Søknaden kan ikke lastes ned før du har valgt enhet')).toBeVisible();

    await unitSelect.selectOption('001');
    const download = page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        response.url().includes('/fyllut/api/documents/cover-page-and-application'),
    );
    await downloadButton.click();

    const response = await download;
    expect(response.status()).toBe(200);
    const body = response.request().postDataJSON() as { enhetNummer: string };
    expect(body.enhetNummer).toBe('001');
  });

  test('shows a fetch error and prevents downloading without the required NAV units', async ({ page }) => {
    await page.route('**/fyllut/api/enhetsliste', (route) =>
      route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }),
    );

    await visitForm(page, '/fyllut/navunitselection?sub=paper');
    await goToPostalInstructions(page);

    await expect(
      page.getByText('En feil har oppstått. Vi kunne ikke laste enheter. Beklager ulempen, prøv igjen senere.'),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Last ned skjema', exact: true })).toBeDisabled();
    await expect(page.getByRole('combobox', { name: UNIT_SELECT_LABEL })).toHaveCount(0);
  });

  test('keeps the selected NAV unit when retrying a failed download', async ({ page }) => {
    let attempts = 0;
    await page.route('**/fyllut/api/documents/cover-page-and-application', (route) => {
      attempts += 1;
      return route.fulfill(
        attempts === 1
          ? { status: 500, contentType: 'application/json', body: '{}' }
          : { status: 200, contentType: 'application/pdf', body: '%PDF-1.4' },
      );
    });

    await visitForm(page, '/fyllut/navunitselection?sub=paper');
    await goToPostalInstructions(page);

    const unitSelect = page.getByRole('combobox', { name: UNIT_SELECT_LABEL });
    const downloadButton = page.getByRole('button', { name: 'Last ned skjema', exact: true });
    await unitSelect.selectOption('001');

    const firstAttempt = page.waitForResponse((response) =>
      response.url().includes('/fyllut/api/documents/cover-page-and-application'),
    );
    await downloadButton.click();
    expect((await firstAttempt).status()).toBe(500);

    await expect(page.getByText('Det skjedde en feil ved nedlasting av søknaden. Vennligst prøv igjen.')).toBeVisible();
    await expect(unitSelect).toHaveValue('001');

    const secondAttempt = page.waitForResponse((response) =>
      response.url().includes('/fyllut/api/documents/cover-page-and-application'),
    );
    await downloadButton.click();
    const response = await secondAttempt;
    expect(response.status()).toBe(200);
    const body = response.request().postDataJSON() as { enhetNummer: string };
    expect(body.enhetNummer).toBe('001');

    await expect(page.getByText('Det skjedde en feil ved nedlasting av søknaden. Vennligst prøv igjen.')).toHaveCount(
      0,
    );
    await expect(page.getByText(/Nedlastingen er ferdig/)).toBeVisible();
  });
});
