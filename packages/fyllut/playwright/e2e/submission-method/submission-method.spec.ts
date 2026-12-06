import type { Page } from '@playwright/test';
import { expect, test } from '../../fixtures/test';
import { editSummaryGroup, saveAndContinue, showAllSteps, visitForm } from '../../helpers/form';

const expectAllStepperLinks = async (page: Page) => {
  await expect(page.getByRole('link', { name: 'Veiledning', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Dine opplysninger', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Vedlegg', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Oppsummering', exact: true })).toBeVisible();
};

const fillDigitalFormToSummary = async (page: Page) => {
  const createDraft = page.waitForResponse(
    (response) => response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/soknad'),
  );
  await visitForm(page, '/fyllut/submissionmethod/veiledning?sub=digital');
  expect((await createDraft).status()).toBe(200);

  const firstUpdate = page.waitForResponse(
    (response) => response.request().method() === 'PUT' && response.url().includes('/fyllut/api/send-inn/soknad'),
  );
  await saveAndContinue(page);
  expect((await firstUpdate).ok()).toBeTruthy();

  await page.getByRole('textbox', { name: 'Fornavn' }).fill('Test');
  await page.getByRole('textbox', { name: 'Etternavn' }).fill('Testesen');
  await page.getByRole('radiogroup', { name: 'Bor du i Norge?' }).getByRole('radio', { name: 'Ja' }).check();

  const supportSelect = page.getByRole('combobox', { name: 'Hva søker du støtte til?' });
  await supportSelect.click();
  await page.getByRole('option', { name: 'Sykkel', exact: true }).click();
  await saveAndContinue(page);

  await page
    .getByRole('radiogroup', { name: /^Annen dokumentasjon/ })
    .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
    .check();
  await saveAndContinue(page);
  await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
};

test.describe('Submission method', () => {
  test.describe('Digital', () => {
    test('renders stepper with links to all panels', async ({ page }) => {
      await visitForm(page, '/fyllut/submissionmethod/veiledning?sub=digital');
      await showAllSteps(page);
      await expectAllStepperLinks(page);
    });

    test('renders stepper on summary page and submits zero conditional attachments with otherDocumentation', async ({
      page,
    }) => {
      await fillDigitalFormToSummary(page);

      await showAllSteps(page);
      await expectAllStepperLinks(page);

      const submit = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' &&
          response.url().includes('/fyllut/api/send-inn/digital-application/'),
      );
      await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
      const response = await submit;
      expect(response.ok()).toBeTruthy();

      const body = response.request().postDataJSON() as {
        submission: { data: { annenDokumentasjon: Array<{ type: string }> } };
      };
      expect(body.submission.data.annenDokumentasjon).toHaveLength(1);
      expect(body.submission.data.annenDokumentasjon[0].type).toBe('other');
    });

    test('includes conditional attachment after editing answers from summary page', async ({ page }) => {
      await fillDigitalFormToSummary(page);

      await showAllSteps(page);
      await editSummaryGroup(page, 'Dine opplysninger');

      const supportSelect = page.getByRole('combobox', { name: 'Hva søker du støtte til?' });
      await supportSelect.click();
      await supportSelect.fill('Brill');
      await page.getByRole('option', { name: 'Briller', exact: true }).click();
      await saveAndContinue(page);

      await page
        .getByRole('radiogroup', { name: /^Bekreftelse fra optiker/ })
        .getByRole('radio', { name: 'Jeg har levert denne dokumentasjonen tidligere' })
        .check();
      await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();

      const submit = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' &&
          response.url().includes('/fyllut/api/send-inn/digital-application/'),
      );
      await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
      const response = await submit;
      expect(response.ok()).toBeTruthy();

      const body = response.request().postDataJSON() as {
        submission: {
          data: {
            annenDokumentasjon: Array<{ type: string }>;
            bekreftelseFraOptiker: { type: string };
          };
        };
      };
      expect(body.submission.data.annenDokumentasjon).toHaveLength(1);
      expect(body.submission.data.bekreftelseFraOptiker.type).toBe('default');
    });
  });

  test.describe('Paper', () => {
    test('renders stepper with links to all panels', async ({ page }) => {
      await visitForm(page, '/fyllut/submissionmethod/veiledning?sub=paper');
      await showAllSteps(page);
      await expectAllStepperLinks(page);
    });
  });
});
