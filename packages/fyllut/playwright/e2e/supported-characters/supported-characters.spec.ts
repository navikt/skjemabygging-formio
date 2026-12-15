import { expect, test, type Page } from '@test';
import { attachmentUploadSection, fileInput, nextStep, saveAndContinue, visitForm } from '../../helpers/form';

const ATTACHMENT_TITLE_LABEL = 'Gi vedlegget et beskrivende navn';
const SMALL_FILE = { name: 'small-file.txt', mimeType: 'text/plain', buffer: Buffer.from('small file') };

const errorMessage = (label: string) =>
  `${label} inneholder tegn som ikke støttes. Fjern uvanlige tegn eller skriv teksten på nytt.`;

const requiredMessage = (label: string) => `Du må fylle ut: ${label}`;

const assertCharacterErrorAndRecovery = async (page: Page, label: string, invalid: string, valid = 'Plain text') => {
  const name = new RegExp(`^${label}( \\(valgfritt\\))?$`);
  const message = errorMessage(label);
  const input = page.getByRole('textbox', { name });

  await input.fill(invalid);
  await nextStep(page);

  await expect(page.getByText(message)).toHaveCount(2);
  await page.getByRole('link', { name: message }).click();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue(invalid);

  await input.fill(valid);
  await expect(page.getByText(message)).toHaveCount(0);
};

test.describe('Supported characters', () => {
  const fieldCases = [
    { panel: 'textfield', label: 'Tekstfelt ikke påkrevd', invalid: 'Hello 😀', valid: 'Hello! #1 *' },
    { panel: 'textarea', label: 'Tekstområde ikke påkrevd', invalid: 'First\nSecond ★', valid: 'Plain text' },
    { panel: 'surname', label: 'Etternavn ikke påkrevd', invalid: 'Name 🇳🇴', valid: 'Name' },
    { panel: 'address', label: 'Vegadresse', invalid: 'Road 1️⃣', valid: 'Road 1' },
  ];

  for (const { panel, label, invalid, valid } of fieldCases) {
    test(`rejects unsupported characters in ${panel} without changing the answer`, async ({ page }) => {
      await visitForm(page, `/fyllut/supportedcharactersfields/${panel}?sub=paper`);
      await assertCharacterErrorAndRecovery(page, label, invalid, valid);
      await expect(page.getByRole('textbox', { name: new RegExp(`^${label}`) })).toHaveValue(valid);
    });
  }

  test('rejects emoji in an email address', async ({ page }) => {
    await visitForm(page, '/fyllut/supportedcharactersfields/email?sub=paper');
    const input = page.getByRole('textbox', { name: /^E-post ikke påkrevd/ });

    await input.fill('😀@example.no');
    await nextStep(page);
    await expect(input).toHaveAttribute('aria-invalid', 'true');

    await input.fill('person@example.no');
    await expect(input).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('removes character errors when the field becomes hidden', async ({ page }) => {
    const createDraft = page.waitForResponse(
      (response) => response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/soknad'),
    );
    await visitForm(page, '/fyllut/supportedcharactersnested?sub=digital');
    expect((await createDraft).status()).toBe(200);

    await saveAndContinue(page);
    await page.getByRole('checkbox', { name: /^Root toggle/ }).check();
    await page.getByRole('checkbox', { name: /^Include expense details/ }).check();
    await page.getByRole('textbox', { name: 'Expense details' }).fill('Receipt 😀');
    await saveAndContinue(page);

    await expect(page.getByRole('link', { name: errorMessage('Expense details') })).toBeVisible();

    await page.getByRole('checkbox', { name: /^Include expense details/ }).uncheck();
    await expect(page.getByRole('textbox', { name: 'Expense details' })).toHaveCount(0);
    await expect(page.getByText(errorMessage('Expense details'))).toHaveCount(0);
  });

  test('validates sender text fields beside the cover-page rule', async ({ page }) => {
    await visitForm(page, '/fyllut/supportedcharacterssender?sub=paper');
    await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
    await nextStep(page);

    await page
      .getByRole('radiogroup', { name: /^Velg avsenderpanel/ })
      .getByRole('radio', { name: 'Person' })
      .check();
    await nextStep(page);

    await assertCharacterErrorAndRecovery(page, 'Representantens fornavn', 'Ola 😀', 'Ola');
    await expect(page.getByRole('textbox', { name: /^Representantens fornavn/ })).toHaveValue('Ola');
  });

  test('blocks file selection until the attachment title is valid', async ({ page }) => {
    let uploadAttempts = 0;
    page.on('request', (request) => {
      if (
        request.method() === 'POST' &&
        /\/fyllut\/api\/send-inn\/digital-application\/[^/]+\/attachments\//.test(request.url())
      ) {
        uploadAttempts += 1;
      }
    });

    const createDraft = page.waitForResponse(
      (response) => response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/soknad'),
    );
    await visitForm(page, '/fyllut/supportedcharactersattachment/visning?sub=digital');
    expect((await createDraft).status()).toBe(200);

    await saveAndContinue(page);
    await expect(page.getByRole('heading', { name: 'Vedlegg' })).toBeVisible();

    const section = attachmentUploadSection(page, 'Annen dokumentasjon upload-only');
    await section.getByRole('button', { name: 'Velg fil', exact: true }).click();
    await expect(section.getByText(requiredMessage(ATTACHMENT_TITLE_LABEL))).toBeVisible();
    await expect(fileInput(section)).toHaveCount(0);

    const titleInput = section.getByRole('textbox', { name: ATTACHMENT_TITLE_LABEL });
    await titleInput.fill('Title 😀');
    await section.getByRole('button', { name: 'Velg fil', exact: true }).click();
    await expect(section.getByText(errorMessage(ATTACHMENT_TITLE_LABEL))).toBeVisible();
    await expect(section.getByText(requiredMessage(ATTACHMENT_TITLE_LABEL))).toHaveCount(0);
    await expect(titleInput).toHaveValue('Title 😀');
    await expect(fileInput(section)).toHaveCount(0);
    expect(uploadAttempts).toBe(0);

    await titleInput.fill('Valid title!');
    await expect(section.getByText(errorMessage(ATTACHMENT_TITLE_LABEL))).toHaveCount(0);
    await expect(fileInput(section)).toHaveCount(1);

    const upload = page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        /\/fyllut\/api\/send-inn\/digital-application\/[^/]+\/attachments\//.test(response.url()),
    );
    await fileInput(section).setInputFiles(SMALL_FILE);
    expect((await upload).status()).toBe(201);

    await expect(section.getByRole('textbox', { name: ATTACHMENT_TITLE_LABEL })).toHaveCount(0);
    await expect(section.getByText('Valid title!')).toBeVisible();
  });

  test('hides invalid uploaded titles and allows re-uploading', async ({ page }) => {
    let releaseUpload!: () => void;
    const heldUpload = new Promise<void>((resolve) => {
      releaseUpload = resolve;
    });
    let interceptedFirst = false;

    const createDraft = page.waitForResponse(
      (response) => response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/soknad'),
    );
    await visitForm(page, '/fyllut/supportedcharactersattachment/visning?sub=digital');
    expect((await createDraft).status()).toBe(200);

    await saveAndContinue(page);
    await expect(page.getByRole('heading', { name: 'Vedlegg' })).toBeVisible();

    const section = attachmentUploadSection(page, 'Annen dokumentasjon upload-only');
    await section.getByRole('textbox', { name: ATTACHMENT_TITLE_LABEL }).fill('Valid title');

    await page.route('**/fyllut/api/send-inn/digital-application/*/attachments/*', async (route) => {
      if (route.request().method() === 'POST' && !interceptedFirst) {
        interceptedFirst = true;
        await heldUpload;
      }
      await route.continue();
    });

    const firstUpload = page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        /\/fyllut\/api\/send-inn\/digital-application\/[^/]+\/attachments\//.test(response.url()),
    );
    await fileInput(section).setInputFiles(SMALL_FILE);

    await section.getByRole('textbox', { name: ATTACHMENT_TITLE_LABEL }).fill('Title 😀');
    releaseUpload();
    expect((await firstUpload).status()).toBe(201);

    await saveAndContinue(page);
    await expect(page.getByText(errorMessage(ATTACHMENT_TITLE_LABEL)).first()).toBeVisible();
    await expect(section.getByRole('button', { name: 'Velg fil', exact: true })).toHaveCount(0);
    await expect(section.getByRole('textbox', { name: ATTACHMENT_TITLE_LABEL })).toHaveCount(0);
    await expect(section.getByText('Title 😀')).toBeVisible();

    const deleteFile = page.waitForResponse(
      (response) =>
        response.request().method() === 'DELETE' &&
        /\/fyllut\/api\/send-inn\/digital-application\/[^/]+\/attachments\//.test(response.url()),
    );
    await section.getByRole('button', { name: 'Slett filen' }).click();
    expect((await deleteFile).status()).toBe(204);

    await section.getByRole('textbox', { name: ATTACHMENT_TITLE_LABEL }).fill('Corrected title');
    const replacementUpload = page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        /\/fyllut\/api\/send-inn\/digital-application\/[^/]+\/attachments\//.test(response.url()),
    );
    await fileInput(section).setInputFiles(SMALL_FILE);
    expect((await replacementUpload).status()).toBe(201);

    await expect(section.getByRole('textbox', { name: ATTACHMENT_TITLE_LABEL })).toHaveCount(0);
    await expect(section.getByText('Corrected title')).toBeVisible();
    await expect(page.getByText(errorMessage(ATTACHMENT_TITLE_LABEL))).toHaveCount(0);
  });

  test('shows the error message in the selected language', async ({ page }) => {
    await visitForm(page, '/fyllut/supportedcharactersfields/textfield?sub=paper&lang=en');
    await page.getByRole('textbox', { name: /^Tekstfelt ikke påkrevd/ }).fill('Hello 😀');
    await nextStep(page);
    await expect(page.getByText(/contains unsupported characters/)).toHaveCount(2);
  });

  test('sanitizes invisible control characters and lookalike punctuation on blur while keeping literal escape text', async ({
    page,
  }) => {
    await visitForm(page, '/fyllut/supportedcharactersfields/address?sub=paper');
    const addressInput = page.getByRole('textbox', { name: /^Vegadresse/ });

    await addressInput.fill('\u0000\u0000Test\u2011adresse\u202F\u000b1');
    await addressInput.blur();
    await expect(addressInput).toHaveValue('Test-adresse  1');
    await nextStep(page);
    await expect(page.getByText(errorMessage('Vegadresse'))).toHaveCount(0);

    await visitForm(page, '/fyllut/supportedcharactersfields/address?sub=paper');
    const literalInput = page.getByRole('textbox', { name: /^Vegadresse/ });
    await literalInput.fill('Literal \\u0000 adresse');
    await literalInput.blur();
    await expect(literalInput).toHaveValue('Literal \\u0000 adresse');
    await nextStep(page);
    await expect(page.getByText(errorMessage('Vegadresse'))).toHaveCount(0);

    await visitForm(page, '/fyllut/supportedcharactersfields/textarea?sub=paper');
    const textArea = page.getByRole('textbox', { name: /^Tekstområde ikke påkrevd/ });
    await textArea.fill('\u0000First\u000b\uF0B7 Second\u2011item — ok');
    await textArea.blur();
    await expect(textArea).toHaveValue('First\n• Second-item — ok');
    await nextStep(page);
    await expect(page.getByText(errorMessage('Tekstområde ikke påkrevd'))).toHaveCount(0);
  });

  test('sanitizes control characters and rejects unsupported visible characters in foreign phone numbers', async ({
    page,
  }) => {
    await visitForm(page, '/fyllut/supportedcharactersfields/phone?sub=paper');
    await page.getByRole('combobox', { name: 'Landskode', exact: true }).selectOption('+46');

    const input = page.getByRole('textbox', { name: /^Telefonnummer ikke påkrevd/ });
    await input.fill('1234\u00005678');
    await input.blur();
    await expect(input).toHaveValue('12345678');

    await assertCharacterErrorAndRecovery(page, 'Telefonnummer ikke påkrevd', '1234😀5678', '12345678');
    await expect(input).toHaveValue('12345678');
  });
});
