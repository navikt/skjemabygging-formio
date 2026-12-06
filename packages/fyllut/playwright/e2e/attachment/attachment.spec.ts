import type { Locator, Page } from '@playwright/test';
import { expect, test } from '../../fixtures/test';
import { expectSummaryGroup, nextStep, showAllSteps, visitForm } from '../../helpers/form';

const LABELS = {
  uploadNow: 'Jeg legger det ved dette skjemaet',
  sendLater: 'Jeg ettersender dokumentasjonen senere',
  alreadySent: 'Jeg har levert denne dokumentasjonen tidligere',
  noAttachment: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved',
  attachmentTitle: 'Gi vedlegget et beskrivende navn',
  addNewAttachment: 'Legg til nytt vedlegg',
  selectFile: 'Velg fil',
};

const uploadViaButton = async (
  page: Page,
  button: Locator,
  file: { name: string; mimeType: string; buffer: Buffer },
) => {
  const [fileChooser] = await Promise.all([page.waitForEvent('filechooser'), button.click()]);
  await fileChooser.setFiles(file);
};

// Minimal valid 1x1 JPEG for personal-id upload on the no-login flow.
const minimalJpeg = Buffer.from(
  '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
  'base64',
);

const saveAndContinue = async (page: Page) => {
  await page.getByRole('button', { name: 'Lagre og fortsett', exact: true }).click();
};

test.describe('Attachment', () => {
  test.describe('Display', () => {
    test('renders enabled default options, allows selection, and shows descriptions', async ({ page }) => {
      await visitForm(page, '/fyllut/attachment/visning?sub=paper');

      const defaultGroup = page.getByRole('radiogroup', { name: 'Vedlegg', exact: true });
      await expect(defaultGroup.getByRole('radio')).toHaveCount(3);
      const uploadNow = defaultGroup.getByRole('radio', { name: LABELS.uploadNow, exact: true });
      await expect(uploadNow).not.toBeChecked();
      await expect(defaultGroup.getByRole('radio', { name: LABELS.sendLater, exact: true })).toBeVisible();
      await expect(defaultGroup.getByRole('radio', { name: LABELS.alreadySent, exact: true })).toBeVisible();

      await uploadNow.check();
      await expect(uploadNow).toBeChecked();

      const describedGroup = page.getByRole('radiogroup', { name: /^Vedlegg med beskrivelse/ });
      await expect(describedGroup).toContainText('Dette er en beskrivelse');
      const extended = page.getByText('Dette er utvidet beskrivelse', { exact: true });
      await expect(extended).toBeHidden();
      await page.getByRole('button', { name: 'mer', exact: true }).click();
      await expect(extended).toBeVisible();
    });
  });

  test.describe('Type other', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/attachment/annet?sub=paper');
    });

    test('renders leggerVedNaa and nei options, requires 50-char paper title with no upload controls, and preserves value', async ({
      page,
    }) => {
      const otherGroup = page.getByRole('radiogroup', { name: /^Annen dokumentasjon/ });
      await expect(otherGroup.getByRole('radio')).toHaveCount(2);
      await expect(otherGroup.getByRole('radio', { name: LABELS.noAttachment, exact: true })).toBeVisible();
      await expect(page.getByRole('textbox', { name: LABELS.attachmentTitle })).toHaveCount(0);

      await otherGroup.getByRole('radio', { name: LABELS.uploadNow, exact: true }).check();
      const titleInput = page.getByRole('textbox', { name: LABELS.attachmentTitle });
      await expect(titleInput).toBeVisible();
      await expect(page.getByRole('button', { name: LABELS.selectFile })).toHaveCount(0);
      await expect(page.getByRole('button', { name: LABELS.addNewAttachment })).toHaveCount(0);

      const requiredError = `Du må fylle ut: ${LABELS.attachmentTitle}`;
      await nextStep(page);
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(2);
      await page.getByRole('link', { name: requiredError, exact: true }).click();
      await expect(titleInput).toBeFocused();

      await titleInput.fill('a'.repeat(51));
      await expect(titleInput).toHaveValue('a'.repeat(50));
      await titleInput.fill('Dokumentasjon av utgifter');
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(0);

      await showAllSteps(page);
      await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
      await expect(page.getByText('Dokumentasjon av utgifter', { exact: true })).toBeVisible();

      await page.getByRole('link', { name: 'Annet', exact: true }).click();
      await expect(titleInput).toHaveValue('Dokumentasjon av utgifter');
    });

    test('clears paper title when switching to nei and back', async ({ page }) => {
      const otherGroup = page.getByRole('radiogroup', { name: /^Annen dokumentasjon/ });
      const titleInput = page.getByRole('textbox', { name: LABELS.attachmentTitle });

      await otherGroup.getByRole('radio', { name: LABELS.uploadNow, exact: true }).check();
      await titleInput.fill('Tidligere beskrivelse');

      await otherGroup.getByRole('radio', { name: LABELS.noAttachment, exact: true }).check();
      await expect(titleInput).toHaveCount(0);

      await otherGroup.getByRole('radio', { name: LABELS.uploadNow, exact: true }).check();
      await expect(titleInput).toHaveValue('');
    });
  });

  test.describe('Validation', () => {
    test('requires only the required attachment and moves focus to its radiogroup', async ({ page }) => {
      await visitForm(page, '/fyllut/attachment/validering?sub=paper');
      const requiredError = 'Du må fylle ut: Vedlegg påkrevd';

      await nextStep(page);
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(2);
      await expect(page.getByText('Du må fylle ut: Vedlegg ikke påkrevd', { exact: true })).toHaveCount(0);

      await page.getByRole('link', { name: requiredError, exact: true }).click();
      const requiredGroup = page.getByRole('radiogroup', { name: 'Vedlegg påkrevd', exact: true });
      await expect(requiredGroup).toBeFocused();
      await requiredGroup.getByRole('radio', { name: LABELS.uploadNow, exact: true }).check();
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(0);
    });
  });

  test.describe('Attachment settings and legacy configurations', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/attachment/vedleggsinnstillinger?sub=paper');
    });

    test('lists options in predefined order, handles conditional textarea, single option, and legacy values array', async ({
      page,
    }) => {
      const newAttachment = page.getByRole('radiogroup', { name: /^Ny vedleggskomponent/ });
      const radios = newAttachment.getByRole('radio');
      await expect(radios).toHaveCount(3);
      await expect(radios.nth(0)).toHaveAttribute('value', 'leggerVedNaa');
      await expect(radios.nth(1)).toHaveAttribute('value', 'ettersender');
      await expect(radios.nth(2)).toHaveAttribute('value', 'nei');

      const extraTextarea = page.getByRole('textbox', { name: 'Ledetekst tilleggsinformasjon', exact: true });
      await expect(extraTextarea).toHaveCount(0);

      await newAttachment.getByRole('radio', { name: LABELS.uploadNow, exact: true }).check();
      await expect(extraTextarea).toBeVisible();
      await extraTextarea.fill('Dette er en test');
      await page.getByRole('textbox', { name: LABELS.attachmentTitle }).fill('Dokumentasjon av utgifter');

      await page
        .getByRole('group', { name: 'Vedlegg med ett valg', exact: true })
        .getByRole('checkbox', { name: LABELS.uploadNow, exact: true })
        .check();

      await page
        .getByRole('radiogroup', { name: 'Gammel radio komponent', exact: true })
        .getByRole('radio', { name: LABELS.alreadySent, exact: true })
        .check();

      await page
        .getByRole('radiogroup', { name: /^Legacy values array/ })
        .getByRole('radio', { name: 'Jeg ettersender dokumentasjonen senere', exact: true })
        .check();

      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Vedleggsinnstillinger', [
        { label: 'Ny vedleggskomponent', value: 'Dette er en test' },
        { label: 'Vedlegg med ett valg', value: LABELS.uploadNow },
        { label: 'Gammel radio komponent', value: LABELS.alreadySent },
        { label: 'Legacy values array', value: 'Jeg ettersender dokumentasjonen senere' },
      ]);

      await page.goBack();
      await expect(extraTextarea).toBeVisible();

      await newAttachment.getByRole('radio', { name: LABELS.sendLater, exact: true }).check();
      await expect(extraTextarea).toHaveCount(0);

      await newAttachment.getByRole('radio', { name: LABELS.noAttachment, exact: true }).check();
      await expect(extraTextarea).toHaveCount(0);
    });

    test('focuses required attachment radiogroups from error summary links and clears errors once answered', async ({
      page,
    }) => {
      await nextStep(page);

      const oldError = page.getByRole('link', { name: 'Du må fylle ut: Gammel radio komponent', exact: true });
      const newError = page.getByRole('link', { name: 'Du må fylle ut: Ny vedleggskomponent', exact: true });
      const oneOptionError = page.getByRole('link', { name: 'Du må fylle ut: Vedlegg med ett valg', exact: true });
      await expect(oldError).toBeVisible();
      await expect(newError).toBeVisible();
      await expect(oneOptionError).toBeVisible();

      await oldError.click();
      const oldGroup = page.getByRole('radiogroup', { name: 'Gammel radio komponent', exact: true });
      await expect(oldGroup).toBeFocused();
      await oldGroup.getByRole('radio', { name: LABELS.uploadNow, exact: true }).check();
      await expect(oldError).toHaveCount(0);

      await newError.click();
      const newGroup = page.getByRole('radiogroup', { name: /^Ny vedleggskomponent/ });
      await expect(newGroup).toBeFocused();
      await newGroup.getByRole('radio', { name: LABELS.uploadNow, exact: true }).check();

      await page
        .getByRole('group', { name: 'Vedlegg med ett valg', exact: true })
        .getByRole('checkbox', { name: LABELS.uploadNow, exact: true })
        .check();
      await page.getByRole('textbox', { name: LABELS.attachmentTitle }).fill('Dokumentasjon av utgifter');

      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
    });

    test('validates single-option attachment after being checked and unchecked', async ({ page }) => {
      await page
        .getByRole('radiogroup', { name: /^Ny vedleggskomponent/ })
        .getByRole('radio', { name: LABELS.sendLater, exact: true })
        .check();
      await page
        .getByRole('radiogroup', { name: 'Gammel radio komponent', exact: true })
        .getByRole('radio', { name: LABELS.alreadySent, exact: true })
        .check();

      const oneOptionError = page.getByRole('link', { name: 'Du må fylle ut: Vedlegg med ett valg', exact: true });
      await nextStep(page);
      await expect(oneOptionError).toBeVisible();

      const checkbox = page
        .getByRole('group', { name: 'Vedlegg med ett valg', exact: true })
        .getByRole('checkbox', { name: LABELS.uploadNow, exact: true });
      await checkbox.check();
      await checkbox.uncheck();
      await expect(oneOptionError).toHaveCount(0);

      await nextStep(page);
      await expect(oneOptionError).toBeVisible();
    });
  });

  test.describe('Translation', () => {
    test('translates label and description', async ({ page }) => {
      await visitForm(page, '/fyllut/attachment/visning?sub=paper&lang=en');
      await expect(page.getByRole('radiogroup', { name: 'Vedlegg (en)', exact: true })).toBeVisible();
      await expect(page.getByRole('radiogroup', { name: /^Vedlegg med beskrivelse \(en\)/ })).toContainText(
        'Dette er en beskrivelse (en)',
      );
    });
  });

  test.describe('Upload-only digital mode', () => {
    test.beforeEach(async ({ page }) => {
      const createDraft = page.waitForResponse(
        (response) => response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/soknad'),
      );
      await visitForm(page, '/fyllut/attachmentuploadonly/visning?sub=digital');
      const draftResponse = await createDraft;
      expect((await draftResponse.json()).shouldUploadAttachmentsInFyllut).toBe(true);
      await saveAndContinue(page);
      await expect(page.getByRole('heading', { name: 'Vedlegg', exact: true })).toBeVisible();
    });

    test('hides uploadNow selector, uploads and downloads a file, allows direct other upload, and validates required file', async ({
      page,
    }) => {
      await expect(page.getByRole('radiogroup', { name: 'Vedlegg upload-only' })).toHaveCount(0);
      await expect(page.getByRole('radiogroup', { name: 'Annen dokumentasjon upload-only' })).toHaveCount(0);

      await saveAndContinue(page);
      await expect(page.getByText('Du må laste opp fil: Vedlegg upload-only', { exact: true })).toHaveCount(2);

      const uploadButtons = page.getByRole('button', { name: LABELS.selectFile, exact: true });
      await expect(uploadButtons).toHaveCount(2);

      const uploadResponse = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' &&
          /\/fyllut\/api\/send-inn\/digital-application\/[^/]+\/attachments\/[^/]+/.test(response.url()),
      );
      await uploadViaButton(page, uploadButtons.first(), {
        name: 'small-file.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('small file content'),
      });
      expect((await uploadResponse).status()).toBe(201);

      const fileLink = page.getByRole('link', { name: 'small-file.txt', exact: true });
      await expect(fileLink).toBeVisible();
      await expect(fileLink).not.toHaveAttribute('download');

      const downloadResponse = page.waitForResponse(
        (response) =>
          response.request().method() === 'GET' &&
          /\/fyllut\/api\/send-inn\/digital-application\/[^/]+\/attachments\/[^/]+\/[^/]+/.test(response.url()),
      );
      await fileLink.click();
      expect((await downloadResponse).status()).toBe(200);

      await page.getByRole('textbox', { name: LABELS.attachmentTitle }).fill('Direkte opplasting');
      const otherUpload = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' &&
          /\/fyllut\/api\/send-inn\/digital-application\/[^/]+\/attachments\/[^/]+/.test(response.url()),
      );
      await uploadViaButton(page, page.getByRole('button', { name: LABELS.selectFile, exact: true }), {
        name: 'test.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('other file content'),
      });
      expect((await otherUpload).status()).toBe(201);
      await expect(page.getByRole('link', { name: 'test.txt', exact: true })).toBeVisible();
    });
  });

  test.describe('Upload-only digital no-login mode', () => {
    test('hides uploadNow selector and shows upload button immediately after ID step', async ({ page }) => {
      await visitForm(page, '/fyllut/attachmentuploadonly/visning?sub=digitalnologin');

      await expect(page.getByRole('heading', { name: 'Legitimasjon', exact: true })).toBeVisible();
      await page
        .getByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?', exact: true })
        .getByRole('radio', { name: 'Norsk pass', exact: true })
        .check();

      const uploadId = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' &&
          response.url().includes('/fyllut/api/send-inn/nologin-application/attachments/personal-id'),
      );
      await uploadViaButton(page, page.getByRole('button', { name: LABELS.selectFile, exact: true }), {
        name: 'id-billy-bruker.jpg',
        mimeType: 'image/jpeg',
        buffer: minimalJpeg,
      });
      expect((await uploadId).status()).toBe(201);
      await expect(page.getByRole('button', { name: 'Slett filen', exact: true })).toBeVisible();

      await nextStep(page);
      await expect(page).not.toHaveURL(/\/legitimasjon/);

      await showAllSteps(page);
      await page.getByRole('link', { name: 'Vedlegg', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Vedlegg', exact: true })).toBeVisible();
      await expect(page.getByRole('radiogroup', { name: 'Vedlegg upload-only' })).toHaveCount(0);
      await expect(page.getByRole('button', { name: LABELS.selectFile, exact: true }).first()).toBeVisible();
    });
  });
});
