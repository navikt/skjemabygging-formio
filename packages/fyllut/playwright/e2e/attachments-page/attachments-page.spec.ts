import { expect, test, type Locator, type Page } from '@test';
import {
  attachmentUploadSection,
  fileInput,
  nextStep,
  showAllSteps,
  summaryGroup,
  visitForm,
} from '../../helpers/form';
import { expectedSubmissionWithoutDeletedAttachment } from './expected';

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

const uploadFileInScope = async (
  page: Page,
  scope: Locator,
  fileName = 'test.txt',
  urlFragment = '/fyllut/api/send-inn/nologin-application/attachments/',
) => {
  const upload = page.waitForResponse(
    (response) => response.request().method() === 'POST' && response.url().includes(urlFragment),
  );
  await fileInput(scope).last().setInputFiles(textFile(fileName));
  const response = await upload;
  expect(response.status()).toBe(201);
  return response;
};

test.describe('Attachments page (paper submission)', () => {
  test.beforeEach(async ({ page }) => {
    await visitForm(page, '/fyllut/attachmentspagepaper?sub=paper');

    await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
    await nextStep(page);
    await expect(page.getByRole('heading', { name: 'Veiledning' })).toBeVisible();

    await nextStep(page);
    await expect(page.getByRole('heading', { name: /Dine opplysninger/ })).toBeVisible();
    await page.getByRole('textbox', { name: 'Fornavn' }).fill('Ola');
    await page.getByRole('textbox', { name: 'Etternavn' }).fill('Nordmann');
    await page.getByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller d-nummer?' }).getByLabel('Ja').check();
    await page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer' }).fill('08842748500');
    await nextStep(page);

    await page.getByRole('radiogroup', { name: 'Høyeste fullførte utdanning' }).getByLabel('Annet').check();
    await nextStep(page);
    await expect(page.getByRole('heading', { name: /Vedlegg/ })).toBeVisible();
  });

  test('shows legacy paper labels for attachment options', async ({ page }) => {
    const group = page.getByRole('radiogroup', { name: /Vedlegg med masse greier/ });
    await expect(group.getByRole('radio', { name: 'Jeg legger det ved dette skjemaet' })).toBeVisible();
    await expect(group.getByRole('radio', { name: 'Jeg ettersender dokumentasjonen senere' })).toBeVisible();
    await expect(group.getByRole('radio', { name: 'Jeg har levert denne dokumentasjonen tidligere' })).toBeVisible();
    await expect(group.getByRole('radio', { name: 'Jeg har ikke denne dokumentasjonen' })).toBeVisible();
    await expect(
      group.getByRole('radio', { name: 'Sendes inn av andre (for eksempel lege, arbeidsgiver)' }),
    ).toBeVisible();
    await expect(group.getByRole('radio', { name: 'Jeg ønsker at Nav innhenter denne dokumentasjonen' })).toBeVisible();

    await expect(group.getByRole('radio', { name: 'Jeg laster opp dette nå' })).toHaveCount(0);
    await expect(group.getByRole('radio', { name: 'Jeg laster opp dette senere' })).toHaveCount(0);
  });

  test('shows the deadline as a warning on the summary page', async ({ page }) => {
    await page
      .getByRole('radiogroup', { name: /Vedlegg med masse greier/ })
      .getByRole('radio', { name: 'Jeg ettersender dokumentasjonen senere' })
      .check();
    await page
      .getByRole('radiogroup', { name: /Bekreftelse på utdanning/ })
      .getByRole('radio', { name: 'Jeg legger det ved dette skjemaet' })
      .check();
    await page
      .getByRole('radiogroup', { name: /Annen dokumentasjon/ })
      .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
      .check();
    await nextStep(page);

    await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
    const attachmentsSummary = summaryGroup(page, 'Vedlegg');
    await expect(
      attachmentsSummary.getByText(
        'Hvis vi ikke har mottatt dette vedlegget innen 14 dager blir saken behandlet med de opplysningene som foreligger.',
      ),
    ).toBeVisible();
    await expect(attachmentsSummary.getByRole('img', { name: 'Advarsel' })).toBeVisible();
  });
});

test.describe('Attachments page (digital no login)', () => {
  const getUploadOnlyAttachment = (page: Page) => attachmentUploadSection(page, 'Vedlegg med ett valg');
  const getOtherAttachment = (page: Page) => attachmentUploadSection(page, 'Annen dokumentasjon');
  const getMainAttachment = (page: Page) =>
    attachmentUploadSection(page, 'Informasjon om din næringsinntekt fra Norge eller utlandet');

  const prepareRepeatedAttachmentSubmission = async (page: Page) => {
    await page.getByRole('link', { name: 'Dine opplysninger', exact: true }).click();
    await page.getByRole('textbox', { name: 'Fornavn' }).fill('Ola');
    await page.getByRole('textbox', { name: 'Etternavn' }).fill('Nordmann');
    await page.getByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller d-nummer?' }).getByLabel('Ja').check();
    await page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer' }).fill('08842748500');
    await nextStep(page);

    await getMainAttachment(page).getByRole('radio', { name: 'Jeg laster opp dette senere' }).check();
    const uploadOnly = getUploadOnlyAttachment(page);
    await uploadFileInScope(page, uploadOnly, 'test.txt');
    await expect(uploadOnly.getByRole('button', { name: 'Slett filen' })).toBeVisible();

    await page
      .getByRole('radiogroup', { name: 'Annen dokumentasjon Har du noen annen dokumentasjon du ønsker å legge ved?' })
      .getByRole('radio', { name: 'Jeg laster opp dette nå' })
      .check();
    const other = getOtherAttachment(page);
    await other.getByLabel('Gi vedlegget et beskrivende navn').fill('Vedleggstittel 1');
    await uploadFileInScope(page, other, 'test.txt');
    await expect(other.getByRole('button', { name: 'Slett filen' })).toBeVisible();
    await other.getByRole('button', { name: 'Legg til nytt vedlegg' }).click();
    await other.getByLabel('Gi vedlegget et beskrivende navn').fill('Vedleggstittel 2');
  };

  const submitWithoutDeletedAttachment = async (page: Page) => {
    await nextStep(page);
    await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
    await expect(page.getByText('Vedleggstittel 1')).toBeVisible();
    await expect(page.getByText('Vedleggstittel 2')).toHaveCount(0);

    const submit = page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' && response.url().endsWith('/fyllut/api/send-inn/nologin-application'),
    );
    await page.getByRole('button', { name: 'Send til Nav' }).click();
    const submitResponse = await submit;
    expect(submitResponse.status()).toBe(200);

    const requestBody = submitResponse.request().postDataJSON() as {
      submission: {
        data: {
          annenDokumentasjon: Array<{
            attachmentId: string;
            title: string;
            value: string;
            files?: Array<{ attachmentId: string; fileName: string }>;
          }>;
        };
      };
    };
    const attachments = requestBody.submission.data.annenDokumentasjon;
    expect(attachments).toHaveLength(1);
    expect(attachments[0]).toMatchObject({
      attachmentId: 'ez0ub3y',
      title: 'Vedleggstittel 1',
      value: 'leggerVedNaa',
    });
    expect(attachments[0].files).toHaveLength(1);
    expect(attachments[0].files?.[0]).toMatchObject({ attachmentId: 'ez0ub3y', fileName: 'test.txt' });
    expect(JSON.stringify(requestBody.submission)).not.toContain('ez0ub3y-1');
    expect(JSON.stringify(requestBody.submission)).not.toContain('Vedleggstittel 2');

    await expect(page.getByRole('heading', { level: 2, name: 'Kvittering' })).toBeVisible();
  };

  test.beforeEach(async ({ page }) => {
    await visitForm(page, '/fyllut/attachmentspagedigitalnologin');
    await page.getByRole('link', { name: 'Send digitalt uten å logge inn' }).click();
    await expect(page.getByRole('heading', { name: 'Legitimasjon' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Velg fil', exact: true })).toHaveCount(0);

    await page.getByLabel('Norsk pass').check();
    await expect(page.getByRole('button', { name: 'Velg fil', exact: true })).toBeVisible();

    const uploadId = page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        response.url().includes('/fyllut/api/send-inn/nologin-application/attachments/personal-id'),
    );
    const [fileChooser] = await Promise.all([
      page.waitForEvent('filechooser'),
      page.getByRole('button', { name: 'Velg fil', exact: true }).click(),
    ]);
    await fileChooser.setFiles(TINY_JPEG);
    expect((await uploadId).status()).toBe(201);
    await expect(page.getByRole('button', { name: 'Slett filen' })).toBeVisible();

    await nextStep(page);
    await nextStep(page);
    await showAllSteps(page);
    await page.getByRole('link', { name: 'Vedlegg', exact: true }).click();
  });

  test.describe('Validation', () => {
    test('displays validation errors when next step button is clicked', async ({ page }) => {
      await expect(page.getByText('Informasjon om din næringsinntekt fra Norge eller utlandet')).toBeVisible();
      await expect(page.getByText('Annen dokumentasjon', { exact: true })).toBeVisible();
      await nextStep(page);

      await expect(
        page.getByText('Du må fylle ut: Informasjon om din næringsinntekt fra Norge eller utlandet'),
      ).toHaveCount(2);
      await expect(page.getByText('Du må laste opp fil: Vedlegg med ett valg')).toHaveCount(2);
      await expect(page.getByText('Du må fylle ut: Annen dokumentasjon')).toHaveCount(2);
    });

    test('validates required attachment with one option', async ({ page }) => {
      await page
        .getByRole('radiogroup', { name: 'Informasjon om din næringsinntekt fra Norge eller utlandet' })
        .getByRole('radio', { name: 'Jeg laster opp dette senere' })
        .check();
      await page
        .getByRole('radiogroup', { name: 'Annen dokumentasjon Har du noen annen dokumentasjon du ønsker å legge ved?' })
        .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
        .check();
      await expect(getUploadOnlyAttachment(page).getByRole('button', { name: 'Velg fil', exact: true })).toBeVisible();

      await nextStep(page);
      await expect(page.getByText('Du må laste opp fil: Vedlegg med ett valg')).toHaveCount(2);
    });
  });

  test('shows digital option labels for digital no login attachments', async ({ page }) => {
    const group = page.getByRole('radiogroup', {
      name: 'Informasjon om din næringsinntekt fra Norge eller utlandet',
    });
    await expect(group.getByRole('radio', { name: 'Jeg laster opp dette nå' })).toBeVisible();
    await expect(group.getByRole('radio', { name: 'Jeg laster opp dette senere' })).toBeVisible();

    await expect(group.getByRole('radio', { name: 'Jeg legger det ved dette skjemaet' })).toHaveCount(0);
    await expect(group.getByRole('radio', { name: 'Jeg ettersender dokumentasjonen senere' })).toHaveCount(0);
  });

  test('hides uploadNow selector when only upload-only option is enabled and allows direct upload', async ({
    page,
  }) => {
    const uploadOnly = getUploadOnlyAttachment(page);
    await expect(uploadOnly.getByRole('button', { name: 'Velg fil', exact: true })).toBeVisible();
    await expect(uploadOnly.getByRole('radio')).toHaveCount(0);
    await expect(uploadOnly.getByRole('checkbox')).toHaveCount(0);

    await uploadFileInScope(page, uploadOnly, 'test.txt');
    await expect(uploadOnly.getByText('test.txt')).toBeVisible();
  });

  test('renders additional description and deadline when existing', async ({ page }) => {
    await page.getByLabel('Jeg laster opp dette senere').check();
    await expect(
      page.getByText(
        'Hvis vi ikke har mottatt dette vedlegget innen 14 dager blir saken behandlet med de opplysningene som foreligger.',
      ),
    ).toBeVisible();

    await page.getByLabel('Jeg har levert denne dokumentasjonen tidligere').check();
    await expect(page.getByLabel('Tittel tilleggsinformasjon')).toBeVisible();
    await expect(page.getByText('Beskrivelse tilleggsinformasjon')).toBeVisible();
  });

  test.describe('Other attachments', () => {
    test('shows only the missing title on upload and validates the other attachments on next', async ({ page }) => {
      await page
        .getByRole('radiogroup', { name: 'Annen dokumentasjon Har du noen annen dokumentasjon du ønsker å legge ved?' })
        .getByRole('radio', { name: 'Jeg laster opp dette nå' })
        .check();

      const other = getOtherAttachment(page);
      await other.getByRole('button', { name: 'Velg fil', exact: true }).click();
      await expect(other.getByText('Du må fylle ut: Gi vedlegget et beskrivende navn')).toBeVisible();
      const missingFile = 'Du må laste opp fil: Vedlegg med ett valg';
      await expect(page.getByText(missingFile, { exact: true })).toHaveCount(0);

      await nextStep(page);
      await expect(page.getByRole('link', { name: missingFile, exact: true })).toBeVisible();

      await other.getByLabel('Gi vedlegget et beskrivende navn').fill('Vedleggstittel');
      await uploadFileInScope(page, other, 'test.txt');
      await expect(page.getByText('Du må fylle ut: Gi vedlegget et beskrivende navn')).toHaveCount(0);
    });

    test('lets you add several attachments', async ({ page }) => {
      await page
        .getByRole('radiogroup', { name: 'Annen dokumentasjon Har du noen annen dokumentasjon du ønsker å legge ved?' })
        .getByRole('radio', { name: 'Jeg laster opp dette nå' })
        .check();

      const other = getOtherAttachment(page);
      await other.getByLabel('Gi vedlegget et beskrivende navn').fill('Vedleggstittel 1');
      await uploadFileInScope(page, other, 'test.txt');
      await other.getByRole('button', { name: 'Legg til nytt vedlegg' }).click();
      await expect(other.getByRole('button', { name: 'Legg til nytt vedlegg' })).toHaveCount(0);

      await other.getByLabel('Gi vedlegget et beskrivende navn').last().fill('Vedleggstittel 2');
      await uploadFileInScope(page, other, 'test.txt');

      await expect(page.getByText('Vedleggstittel 1')).toBeVisible();
      await expect(page.getByText('Vedleggstittel 2')).toBeVisible();
      await expect(page.getByText('test.txt')).toHaveCount(2);
    });

    test('cleans up a late upload without restoring or submitting the cancelled attachment', async ({
      page,
      expectMockRequest,
    }) => {
      await prepareRepeatedAttachmentSubmission(page);

      let releaseUpload!: () => void;
      const heldResponse = new Promise<void>((resolve) => {
        releaseUpload = resolve;
      });
      type UploadResult = { status: number; body: { attachmentId: string; fileId: string } };
      let resolveUpload!: (upload: UploadResult) => void;
      const uploadPromise = new Promise<UploadResult>((resolve) => {
        resolveUpload = resolve;
      });

      await page.route('**/fyllut/api/send-inn/nologin-application/attachments/ez0ub3y-1', async (route) => {
        if (route.request().method() !== 'POST') {
          await route.continue();
          return;
        }
        const response = await route.fetch();
        resolveUpload({ status: response.status(), body: await response.json() });
        await heldResponse;
        await route.fulfill({ response });
      });

      const deletePaths: string[] = [];
      const deleteResponsePromise = page.waitForResponse(
        (response) =>
          response.request().method() === 'DELETE' &&
          response.url().includes('/fyllut/api/send-inn/nologin-application/attachments/'),
      );
      page.on('request', (request) => {
        if (
          request.method() === 'DELETE' &&
          request.url().includes('/fyllut/api/send-inn/nologin-application/attachments/')
        ) {
          deletePaths.push(new URL(request.url()).pathname);
        }
      });

      const other = getOtherAttachment(page);
      await fileInput(other).last().setInputFiles(textFile('small-file.txt'));
      const upload = await uploadPromise;
      expect(upload.status).toBe(201);
      expect(upload.body.attachmentId).toBe('ez0ub3y-1');
      const uploadedFileId = upload.body.fileId;
      expect(uploadedFileId).toBeTruthy();

      await expect(other.getByText('small-file.txt')).toBeVisible();
      const deleteButton = other.getByRole('button', { name: 'Slett vedlegg' });
      await expect(deleteButton).toBeEnabled();
      await deleteButton.click();

      await expect(other.getByLabel('Gi vedlegget et beskrivende navn')).toHaveCount(0);
      await expect(other.getByText('small-file.txt')).toHaveCount(0);
      expect(deletePaths).toHaveLength(0);

      releaseUpload();
      const deleteResponse = await deleteResponsePromise;
      expect(new URL(deleteResponse.request().url()).pathname).toBe(
        `/fyllut/api/send-inn/nologin-application/attachments/ez0ub3y-1/${uploadedFileId}`,
      );
      expect(deleteResponse.status()).toBe(204);
      expect(deletePaths).toHaveLength(1);

      await expect(other.getByText('Vedleggstittel 1')).toBeVisible();
      await expect(other.getByText('Vedleggstittel 2')).toHaveCount(0);
      await expect(other.getByText('test.txt')).toHaveCount(1);
      await expect(other.getByText('small-file.txt')).toHaveCount(0);
      await expect(other.getByRole('button', { name: 'Slett filen' })).toHaveCount(1);

      await submitWithoutDeletedAttachment(page);
      await expectMockRequest('innsending.submitNologin', expectedSubmissionWithoutDeletedAttachment);
    });

    test('lets you add more attachments after visiting summary page', async ({ page }) => {
      await page
        .getByRole('radiogroup', { name: 'Informasjon om din næringsinntekt fra Norge eller utlandet' })
        .getByRole('radio', { name: 'Jeg laster opp dette senere' })
        .check();
      await uploadFileInScope(page, getUploadOnlyAttachment(page), 'test.txt');

      await page
        .getByRole('radiogroup', { name: 'Annen dokumentasjon Har du noen annen dokumentasjon du ønsker å legge ved?' })
        .getByRole('radio', { name: 'Jeg laster opp dette nå' })
        .check();
      const other = getOtherAttachment(page);
      await other.getByLabel('Gi vedlegget et beskrivende navn').fill('Vedleggstittel 1');
      await uploadFileInScope(page, other, 'test.txt');
      await other.getByRole('button', { name: 'Legg til nytt vedlegg' }).click();
      await other.getByLabel('Gi vedlegget et beskrivende navn').last().fill('Vedleggstittel 2');
      await uploadFileInScope(page, other, 'test.txt');

      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();

      await page.getByRole('link', { name: 'Vedlegg', exact: true }).click();
      await other.getByRole('button', { name: 'Legg til nytt vedlegg' }).click();
      await other.getByLabel('Gi vedlegget et beskrivende navn').last().fill('Vedleggstittel 3');
      await uploadFileInScope(page, other, 'test.txt');

      await expect(page.getByText('Vedleggstittel 1')).toBeVisible();
      await expect(page.getByText('Vedleggstittel 2')).toBeVisible();
      await expect(page.getByText('Vedleggstittel 3')).toBeVisible();
      await expect(page.getByText('test.txt')).toHaveCount(4);

      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
      await expect(page.getByText('Vedleggstittel 1')).toBeVisible();
      await expect(page.getByText('Vedleggstittel 2')).toBeVisible();
      await expect(page.getByText('Vedleggstittel 3')).toBeVisible();
      await expect(page.getByText('test.txt')).toHaveCount(4);
    });

    test('does not submit a deleted attachment without uploaded files', async ({ page, expectMockRequest }) => {
      await prepareRepeatedAttachmentSubmission(page);
      const deleteRequests: string[] = [];
      page.on('request', (request) => {
        if (
          request.method() === 'DELETE' &&
          request.url().includes('/fyllut/api/send-inn/nologin-application/attachments/')
        ) {
          deleteRequests.push(request.url());
        }
      });

      await getOtherAttachment(page).getByRole('button', { name: 'Slett vedlegg' }).click();
      await expect(page.getByText('Vedleggstittel 1')).toBeVisible();
      await expect(page.getByText('Vedleggstittel 2')).toHaveCount(0);
      await expect(page.getByText('Gi vedlegget et beskrivende navn')).toHaveCount(0);
      expect(deleteRequests).toHaveLength(0);

      await submitWithoutDeletedAttachment(page);
      await expectMockRequest('innsending.submitNologin', expectedSubmissionWithoutDeletedAttachment);
    });

    test('lets you delete an uploaded attachment', async ({ page }) => {
      await page
        .getByRole('radiogroup', { name: 'Annen dokumentasjon Har du noen annen dokumentasjon du ønsker å legge ved?' })
        .getByRole('radio', { name: 'Jeg laster opp dette nå' })
        .check();

      const other = getOtherAttachment(page);
      await other.getByLabel('Gi vedlegget et beskrivende navn').fill('Vedleggstittel 1');
      await uploadFileInScope(page, other, 'test.txt');
      await other.getByRole('button', { name: 'Legg til nytt vedlegg' }).click();
      await other.getByLabel('Gi vedlegget et beskrivende navn').last().fill('Vedleggstittel 2');
      await uploadFileInScope(page, other, 'test.txt');

      await expect(other.getByRole('button', { name: 'Slett filen' })).toHaveCount(2);
      await other.getByRole('button', { name: 'Slett filen' }).last().click();

      await expect(page.getByText('test.txt')).toHaveCount(1);
      await expect(page.getByText('Vedleggstittel 1')).toBeVisible();
      await expect(page.getByText('Vedleggstittel 2')).toHaveCount(0);
      await expect(page.getByText('Gi vedlegget et beskrivende navn')).toHaveCount(0);
    });

    test('is still valid after deleting the first attachment', async ({ page }) => {
      await page
        .getByRole('radiogroup', { name: 'Informasjon om din næringsinntekt fra Norge eller utlandet' })
        .getByRole('radio', { name: 'Jeg laster opp dette senere' })
        .check();
      await uploadFileInScope(page, getUploadOnlyAttachment(page), 'test.txt');

      await page
        .getByRole('radiogroup', { name: 'Annen dokumentasjon Har du noen annen dokumentasjon du ønsker å legge ved?' })
        .getByRole('radio', { name: 'Jeg laster opp dette nå' })
        .check();
      const other = getOtherAttachment(page);
      await other.getByLabel('Gi vedlegget et beskrivende navn').fill('Vedleggstittel 1');
      await uploadFileInScope(page, other, 'test.txt');
      await other.getByRole('button', { name: 'Legg til nytt vedlegg' }).click();
      await other.getByLabel('Gi vedlegget et beskrivende navn').last().fill('Vedleggstittel 2');
      await uploadFileInScope(page, other, 'test.txt');

      await expect(other.getByRole('button', { name: 'Slett filen' })).toHaveCount(2);
      await other.getByRole('button', { name: 'Slett filen' }).nth(1).click();

      await expect(page.getByText('test.txt')).toHaveCount(2);
      await expect(page.getByText(/^Vedleggstittel [12]$/)).toHaveCount(1);

      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      await expect(page.getByText('Du må fylle ut: Annen dokumentasjon')).toHaveCount(0);
      await expect(page.getByRole('heading', { level: 3, name: 'Vedlegg', exact: true })).toBeVisible();
    });
  });

  test.describe('Deleting files', () => {
    test('removes all attachments when delete all button is clicked', async ({ page }) => {
      const uploadedFileIds: string[] = [];
      const deletedFilePaths: string[] = [];
      let deleteAllCalls = 0;

      page.on('request', (request) => {
        if (request.method() !== 'DELETE') {
          return;
        }
        const pathname = new URL(request.url()).pathname;
        if (pathname === '/fyllut/api/send-inn/nologin-application/attachments/eiajfi8') {
          deleteAllCalls += 1;
        }
      });

      const main = getMainAttachment(page);
      await main.getByRole('radio', { name: 'Jeg laster opp dette nå' }).check();

      for (const expectedCount of [1, 2]) {
        const response = await uploadFileInScope(
          page,
          main,
          'test.txt',
          '/fyllut/api/send-inn/nologin-application/attachments/eiajfi8',
        );
        const body = (await response.json()) as { fileId: string };
        expect(typeof body.fileId).toBe('string');
        expect(body.fileId).not.toBe('');
        uploadedFileIds.push(body.fileId);
        await expect(main.getByRole('button', { name: 'Slett filen' })).toHaveCount(expectedCount);
      }

      await expect(main.getByText('test.txt')).toHaveCount(2);

      const deletePromises = uploadedFileIds.map((fileId) =>
        page.waitForResponse((response) => {
          const isMatch =
            response.request().method() === 'DELETE' &&
            new URL(response.request().url()).pathname ===
              `/fyllut/api/send-inn/nologin-application/attachments/eiajfi8/${fileId}`;
          if (isMatch) {
            deletedFilePaths.push(new URL(response.request().url()).pathname);
          }
          return isMatch;
        }),
      );
      await main.getByRole('button', { name: 'Slett alle' }).click();
      const deleteResponses = await Promise.all(deletePromises);

      expect(deleteResponses.map((r) => r.status())).toEqual([204, 204]);
      expect(new Set(uploadedFileIds).size).toBe(2);
      expect(deletedFilePaths).toHaveLength(2);
      expect(deleteAllCalls).toBe(0);

      await expect(main.getByText('test.txt')).toHaveCount(0);
      await expect(main.getByRole('button', { name: 'Slett filen' })).toHaveCount(0);
      await expect(main.getByRole('button', { name: 'Slett alle' })).toHaveCount(0);
      await expect(main.getByRole('button', { name: 'Velg fil', exact: true })).toBeVisible();
    });

    test('removes all attachments on cancel', async ({ page }) => {
      const main = getMainAttachment(page);
      await main.getByRole('radio', { name: 'Jeg laster opp dette nå' }).check();
      await uploadFileInScope(page, main, 'test.txt');
      await expect(main.getByText('test.txt')).toBeVisible();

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
