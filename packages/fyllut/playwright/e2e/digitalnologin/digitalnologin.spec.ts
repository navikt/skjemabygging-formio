import { expect, test, type Locator, type Page } from '@test';
import {
  attachmentUploadSection,
  captchaHoneypot,
  nextStep,
  previousStep,
  showAllSteps,
  summaryGroup,
  visitForm,
} from '../../helpers/form';

const TINY_JPEG = {
  name: 'id-billy-bruker.jpg',
  mimeType: 'image/jpeg',
  buffer: Buffer.from(
    '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
    'base64',
  ),
};

const textFile = (name: string) => ({
  name,
  mimeType: 'text/plain',
  buffer: Buffer.from(`Content for ${name}`),
});

const uploadFile = async (
  page: Page,
  button: Locator,
  file: { name: string; mimeType: string; buffer: Buffer },
  expectedStatus = 201,
) => {
  const upload = page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' &&
      response.url().includes('/fyllut/api/send-inn/nologin-application/attachments/'),
  );
  const [fileChooser] = await Promise.all([page.waitForEvent('filechooser'), button.click()]);
  await fileChooser.setFiles(file);
  const response = await upload;
  expect(response.status()).toBe(expectedStatus);
  return response;
};

const verifyUploadOnlyAttachmentAndUpload = async (page: Page) => {
  await expect(page.getByRole('radiogroup', { name: 'Vedlegg med ett valg' })).toHaveCount(0);
  const uploadOnlySection = attachmentUploadSection(page, 'Vedlegg med ett valg');
  const selectButton = uploadOnlySection.getByRole('button', { name: 'Velg fil', exact: true });
  await expect(selectButton).toBeVisible();
  await uploadFile(page, selectButton, textFile('test.txt'));
};

test.describe('Digital no login', () => {
  test.describe('Form with attachments', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/digitalnologinattachmentpanel');
      await page.getByRole('link', { name: 'Send digitalt uten å logge inn' }).click();
      await page.getByLabel('Norsk pass').check();
      await uploadFile(page, page.getByRole('button', { name: 'Velg fil', exact: true }), TINY_JPEG);
      await nextStep(page);
    });

    test('navigates to attachment panel', async ({ page }) => {
      await showAllSteps(page);
      await expect(page.getByRole('link', { name: 'Vedlegg', exact: true })).toBeVisible();

      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Dine opplysninger' })).toBeVisible();
      await page.getByRole('textbox', { name: 'Tekstfelt' }).fill('abc');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Vedlegg' })).toBeVisible();
      await page
        .getByRole('radiogroup', { name: 'Informasjon om din næringsinntekt fra Norge eller utlandet' })
        .getByRole('radio', { name: 'Jeg laster opp dette senere' })
        .check();
      await verifyUploadOnlyAttachmentAndUpload(page);
      await page
        .getByRole('radiogroup', { name: 'Annen dokumentasjon Har du noen annen dokumentasjon du ønsker å legge ved?' })
        .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
        .check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
      const attachmentsSummary = summaryGroup(page, 'Vedlegg');
      await expect(
        attachmentsSummary.getByText('Informasjon om din næringsinntekt fra Norge eller utlandet'),
      ).toBeVisible();
      await expect(attachmentsSummary.getByText('Jeg laster opp dette senere')).toBeVisible();
      await expect(attachmentsSummary.getByText('Annen dokumentasjon')).toBeVisible();
      await expect(
        attachmentsSummary.getByText('Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved'),
      ).toBeVisible();

      await previousStep(page);
      await expect(page.getByRole('heading', { name: 'Vedlegg' })).toBeVisible();
    });

    test('navigates to attachment panel using the link in the form stepper', async ({ page }) => {
      await showAllSteps(page);
      await page.getByRole('link', { name: 'Vedlegg', exact: true }).click();
      await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();

      await page
        .getByRole('radiogroup', { name: 'Informasjon om din næringsinntekt fra Norge eller utlandet' })
        .getByRole('radio', { name: 'Jeg laster opp dette senere' })
        .check();
      await verifyUploadOnlyAttachmentAndUpload(page);
      await page
        .getByRole('radiogroup', { name: 'Annen dokumentasjon Har du noen annen dokumentasjon du ønsker å legge ved?' })
        .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
        .check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
      await page.getByRole('link', { name: 'Vedlegg', exact: true }).click();
      await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();
    });
  });

  test.describe('Form without attachments', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/digitalnologindigitalnologin');
      await page.getByRole('link', { name: 'Send digitalt uten å logge inn' }).click();
    });

    test('shows validation errors if no personal ID has been uploaded', async ({ page }) => {
      await expect(page.getByRole('heading', { name: 'Legitimasjon' })).toBeVisible();
      await nextStep(page);

      const idError = 'Du må fylle ut: Hvilken legitimasjon ønsker du å bruke?';
      await expect(
        page.getByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' }).getByText(idError),
      ).toBeVisible();
      await expect(page.getByRole('link', { name: idError })).toBeVisible();

      await page.getByLabel('Norsk pass').check();
      await expect(page.getByRole('link', { name: idError })).toHaveCount(0);

      await nextStep(page);
      await page
        .getByRole('link', { name: 'Du må laste opp et gyldig identifikasjonsdokument før du kan fortsette.' })
        .click();
      await expect(page.getByRole('button', { name: 'Velg fil', exact: true })).toBeFocused();
    });

    test('lets you upload a file when selecting a type of personal ID', async ({ page }) => {
      await expect(page.getByRole('heading', { name: 'Legitimasjon' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Velg fil', exact: true })).toHaveCount(0);

      await page.getByLabel('Norsk pass').check();
      const selectButton = page.getByRole('button', { name: 'Velg fil', exact: true });
      await expect(selectButton).toBeVisible();

      await uploadFile(page, selectButton, textFile('test.txt'));
      await expect(page.getByText('test.txt')).toBeVisible();
      await expect(page.getByText('0,01 MB')).toBeVisible();

      await nextStep(page);
      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Dine opplysninger' })).toBeVisible();
    });

    test('redirects user if ID upload returns 403', async ({ page, mockEndpoint }) => {
      await mockEndpoint('innsending.uploadFile', { status: 403 });
      await page.getByLabel('Norsk pass').check();

      await uploadFile(page, page.getByRole('button', { name: 'Velg fil', exact: true }), textFile('test.txt'), 403);

      await expect(page.getByRole('heading', { name: 'Du må starte utfyllingen på nytt' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Start på nytt' })).toBeVisible();
    });

    test('does not navigate to attachment panel', async ({ page }) => {
      await page.getByLabel('Norsk pass').check();
      await uploadFile(page, page.getByRole('button', { name: 'Velg fil', exact: true }), TINY_JPEG);
      await nextStep(page);

      await showAllSteps(page);
      await expect(page.getByRole('link', { name: 'Dine opplysninger', exact: true })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Vedlegg', exact: true })).toHaveCount(0);

      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Dine opplysninger' })).toBeVisible();
      await page.getByRole('textbox', { name: 'Tekstfelt' }).fill('abc');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
      await expect(page.getByText('Vedlegg', { exact: true })).toHaveCount(0);

      await previousStep(page);
      await expect(page.getByRole('heading', { name: 'Dine opplysninger' })).toBeVisible();
    });

    test.describe('Deleting files', () => {
      test.beforeEach(async ({ page }) => {
        await page.getByLabel('Norsk pass').check();
        await uploadFile(page, page.getByRole('button', { name: 'Velg fil', exact: true }), textFile('test.txt'));
      });

      test('deletes a file when clicking the delete button', async ({ page }) => {
        await expect(page.getByText('Hvilken legitimasjon ønsker du å bruke?')).toHaveCount(0);
        await expect(page.getByRole('button', { name: 'Velg fil', exact: true })).toHaveCount(0);
        await expect(page.getByText('test.txt')).toBeVisible();

        await page.getByRole('button', { name: 'Slett filen' }).click();
        await expect(page.getByText('test.txt')).toHaveCount(0);
        await expect(page.getByText('Hvilken legitimasjon ønsker du å bruke?')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Velg fil', exact: true })).toBeVisible();
      });

      test('deletes files when clicking the cancel button', async ({ page }) => {
        await expect(page.getByText('test.txt')).toBeVisible();

        const deleteAll = page.waitForResponse(
          (response) =>
            response.request().method() === 'DELETE' &&
            response.url().endsWith('/fyllut/api/send-inn/nologin-application'),
        );
        await page.getByRole('button', { name: 'Avbryt og slett' }).click();
        await page.getByRole('button', { name: 'Ja, avbryt og slett' }).click();
        expect((await deleteAll).status()).toBe(204);
      });
    });
  });

  test.describe('Captcha', () => {
    let captchaRequests = 0;

    test.beforeEach(async ({ page }) => {
      captchaRequests = 0;
      page.on('request', (request) => {
        if (request.method() === 'POST' && request.url().includes('/fyllut/api/captcha')) {
          captchaRequests += 1;
        }
      });

      await visitForm(page, '/fyllut/digitalnologindigitalnologin');
      await page.getByRole('link', { name: 'Send digitalt uten å logge inn' }).click();
    });

    test('prevents uploading files when the honey pot is filled', async ({ page }) => {
      await captchaHoneypot(page).fill('Trym');
      await page.getByLabel('Norsk pass').check();

      const captcha = page.waitForResponse(
        (response) => response.request().method() === 'POST' && response.url().includes('/fyllut/api/captcha'),
      );
      const [fileChooser] = await Promise.all([
        page.waitForEvent('filechooser'),
        page.getByRole('button', { name: 'Velg fil', exact: true }).click(),
      ]);
      await fileChooser.setFiles(textFile('test.txt'));
      expect((await captcha).status()).toBe(400);

      await expect(
        page.getByText('Det oppstod en feil under opplasting av filen. Prøv igjen senere.').first(),
      ).toBeVisible();
    });

    test('allows uploading files after captcha is completed', async ({ page }) => {
      await page.getByLabel('Norsk pass').check();

      const captcha = page.waitForResponse(
        (response) => response.request().method() === 'POST' && response.url().includes('/fyllut/api/captcha'),
      );
      await uploadFile(page, page.getByRole('button', { name: 'Velg fil', exact: true }), TINY_JPEG);
      expect((await captcha).status()).toBe(200);

      await expect(
        page.getByRole('listitem').filter({
          hasText: 'id-billy-bruker.jpg',
          has: page.getByRole('button', { name: 'Slett filen' }),
        }),
      ).toBeVisible();
      await expect(page.getByRole('button', { name: 'Slett filen' })).toBeVisible();
      await expect(page.getByText('Det oppstod en feil under opplasting av filen. Prøv igjen senere.')).toHaveCount(0);
    });

    test('reuses the token on second upload without invoking captcha again', async ({ page }) => {
      await page.getByLabel('Norsk pass').check();

      const firstUpload = await uploadFile(
        page,
        page.getByRole('button', { name: 'Velg fil', exact: true }),
        TINY_JPEG,
      );
      const firstToken = firstUpload.request().headers().nologintoken;
      expect(typeof firstToken).toBe('string');
      expect(captchaRequests).toBe(1);

      const deleteFile = page.waitForResponse(
        (response) =>
          response.request().method() === 'DELETE' &&
          response.url().includes('/fyllut/api/send-inn/nologin-application/attachments/personal-id/'),
      );
      await page.getByRole('button', { name: 'Slett filen' }).click();
      const deleteResponse = await deleteFile;
      expect(deleteResponse.status()).toBe(204);
      expect(deleteResponse.request().headers().nologintoken).toBe(firstToken);
      await expect(page.getByText('id-billy-bruker.jpg')).toHaveCount(0);

      const secondUpload = await uploadFile(
        page,
        page.getByRole('button', { name: 'Velg fil', exact: true }),
        textFile('small-file.txt'),
      );
      expect(secondUpload.request().headers().nologintoken).toBe(firstToken);
      await expect(page.getByText('small-file.txt')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Slett filen' })).toBeVisible();
      expect(captchaRequests).toBe(1);
    });
  });
});
