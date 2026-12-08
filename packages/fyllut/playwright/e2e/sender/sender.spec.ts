import { expect, test, type Page } from '@test';
import { expectSummaryGroup, nextStep, visitForm } from '../../helpers/form';

type SenderField = {
  label: string;
  value: string;
};

const INTRO_CONFIRMATION =
  /Jeg bekrefter at jeg vil svare så riktig som jeg kan|I confirm that I will answer as accurately as I can/;

const PERSON_FIELDS: SenderField[] = [
  { label: 'Representantens fødselsnummer eller d-nummer', value: '22859597622' },
  { label: 'Representantens fornavn', value: 'Ola' },
  { label: 'Representantens etternavn', value: 'Nordmann' },
];

const ORGANIZATION_FIELDS: SenderField[] = [
  {
    label: 'Organisasjonsnummeret til den virksomheten / underenheten du representerer',
    value: '889640782',
  },
  { label: 'Virksomhetens navn', value: 'NAV Test AS' },
];

const NESTED_ORGANIZATION_FIELDS: SenderField[] = [
  {
    label: 'Organisasjonsnummeret til den virksomheten / underenheten du representerer',
    value: '889640782',
  },
  { label: 'Virksomhetens navn', value: 'Nested NAV Test AS' },
];

const CONDITIONAL_PERSON_FIELDS: SenderField[] = [
  { label: 'Representantens fødselsnummer eller d-nummer', value: '11918174526' },
  { label: 'Representantens fornavn', value: 'Kari' },
  { label: 'Representantens etternavn', value: 'Sender' },
];

const PREFILLED_PERSON_FIELDS: SenderField[] = [
  { label: 'Representantens fødselsnummer eller d-nummer', value: '08842748500' },
  { label: 'Representantens fornavn', value: 'Ola' },
  { label: 'Representantens etternavn', value: 'Nordmann' },
];

// Minimal valid 1x1 JPEG for personal-id upload on the no-login flow.
const minimalJpeg = Buffer.from(
  '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
  'base64',
);

const startPaperToSelector = async (page: Page) => {
  await visitForm(page, '/fyllut/sender?sub=paper');
  await page.getByRole('checkbox', { name: INTRO_CONFIRMATION }).check();
  await nextStep(page);
  await expect(page.getByRole('heading', { name: /^Velg avsenderpanel/ })).toBeVisible();
};

const completeNoLoginIdAndSelectPanel = async (page: Page, panelName: string) => {
  await visitForm(page, '/fyllut/sender/legitimasjon?sub=digitalnologin');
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
  const [fileChooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByRole('button', { name: 'Velg fil', exact: true }).click(),
  ]);
  await fileChooser.setFiles({ name: 'id-billy-bruker.jpg', mimeType: 'image/jpeg', buffer: minimalJpeg });
  expect((await uploadId).status()).toBe(201);
  await expect(page.getByRole('button', { name: 'Slett filen', exact: true })).toBeVisible();

  await nextStep(page);
  await page.getByRole('checkbox', { name: INTRO_CONFIRMATION }).check();
  await nextStep(page);
  await page
    .getByRole('radiogroup', { name: /^Velg avsenderpanel/ })
    .getByRole('radio', { name: panelName, exact: true })
    .check();
  await nextStep(page);
  await expect(page.getByRole('heading', { name: panelName, exact: true })).toBeVisible();
};

const submitNoLoginAndExpectReceipt = async (page: Page) => {
  const submission = page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' && response.url().endsWith('/fyllut/api/send-inn/nologin-application'),
  );
  await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
  const response = await submission;
  expect(response.status()).toBe(200);
  await expect(page.getByRole('heading', { name: /Kvittering/ })).toBeVisible();
};

const personSender = ([id, firstName, lastName]: SenderField[]) => ({
  idType: 'FNR',
  id: id.value,
  navn: `${firstName.value} ${lastName.value}`,
});

const organizationSender = ([orgNumber, name]: SenderField[]) => ({
  idType: 'ORGNR',
  id: orgNumber.value,
  navn: name.value,
});

test.describe('Sender', () => {
  test.describe('Panel selection', () => {
    test('shows the panel selector before any sender panel and navigates to the chosen panel', async ({ page }) => {
      await startPaperToSelector(page);

      const selector = page.getByRole('radiogroup', { name: /^Velg avsenderpanel/ });
      await expect(selector).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Person', exact: true })).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Organisasjon', exact: true })).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Organisasjon nested container', exact: true })).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Valgstyrt avsender', exact: true })).toHaveCount(0);

      await selector.getByRole('radio', { name: 'Organisasjon', exact: true }).check();
      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Organisasjon', exact: true })).toBeVisible();
    });
  });

  test.describe('Person panel', () => {
    test('renders interactable person fields and validates required and invalid input', async ({ page }) => {
      await startPaperToSelector(page);
      await page
        .getByRole('radiogroup', { name: /^Velg avsenderpanel/ })
        .getByRole('radio', { name: 'Person', exact: true })
        .check();
      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Person', exact: true })).toBeVisible();

      for (const { label } of PERSON_FIELDS) {
        const input = page.getByRole('textbox', { name: label, exact: true });
        await expect(input).toBeVisible();
        await expect(input).toBeEnabled();
        await expect(input).toBeEditable();
      }

      await nextStep(page);
      for (const { label } of PERSON_FIELDS) {
        await expect(page.getByText(`Du må fylle ut: ${label}`, { exact: true })).toHaveCount(2);
      }

      await page.getByRole('textbox', { name: PERSON_FIELDS[0].label, exact: true }).fill('12345678911');
      await page.getByRole('textbox', { name: PERSON_FIELDS[1].label, exact: true }).fill('Ola=');
      await page.getByRole('textbox', { name: PERSON_FIELDS[2].label, exact: true }).fill('Nordmann!');
      await nextStep(page);

      await expect(
        page.getByText('Dette er ikke et gyldig fødselsnummer eller d-nummer (11 siffer)', { exact: true }),
      ).toHaveCount(2);
      await expect(page.getByText(`${PERSON_FIELDS[1].label} inneholder ugyldige tegn`, { exact: true })).toHaveCount(
        2,
      );
      await expect(page.getByText(`${PERSON_FIELDS[2].label} inneholder ugyldige tegn`, { exact: true })).toHaveCount(
        2,
      );
    });

    test('submits no-login application with person sender to receipt', async ({ page, expectMockRequest }) => {
      await completeNoLoginIdAndSelectPanel(page, 'Person');
      for (const { label, value } of PERSON_FIELDS) {
        await page.getByRole('textbox', { name: label, exact: true }).fill(value);
      }
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Person', PERSON_FIELDS);

      await submitNoLoginAndExpectReceipt(page);
      await expectMockRequest('innsending.submitNologin', { avsender: personSender(PERSON_FIELDS) });
    });
  });

  test.describe('Organization panel', () => {
    test('renders interactable organization fields and validates required and invalid input', async ({ page }) => {
      await startPaperToSelector(page);
      await page
        .getByRole('radiogroup', { name: /^Velg avsenderpanel/ })
        .getByRole('radio', { name: 'Organisasjon', exact: true })
        .check();
      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Organisasjon', exact: true })).toBeVisible();

      for (const { label } of ORGANIZATION_FIELDS) {
        const input = page.getByRole('textbox', { name: label, exact: true });
        await expect(input).toBeVisible();
        await expect(input).toBeEnabled();
        await expect(input).toBeEditable();
      }

      await nextStep(page);
      for (const { label } of ORGANIZATION_FIELDS) {
        await expect(page.getByText(`Du må fylle ut: ${label}`, { exact: true })).toHaveCount(2);
      }

      await page.getByRole('textbox', { name: ORGANIZATION_FIELDS[0].label, exact: true }).fill('123');
      await page.getByRole('textbox', { name: ORGANIZATION_FIELDS[1].label, exact: true }).fill('NAV!');
      await nextStep(page);

      await expect(
        page.getByText('Dette er ikke et gyldig organisasjonsnummer. Sjekk at du har tastet riktig.', { exact: true }),
      ).toHaveCount(2);
      await expect(
        page.getByText(`${ORGANIZATION_FIELDS[1].label} inneholder ugyldige tegn`, { exact: true }),
      ).toHaveCount(2);
    });

    test('submits no-login application with organization sender to receipt', async ({ page, expectMockRequest }) => {
      await completeNoLoginIdAndSelectPanel(page, 'Organisasjon');
      for (const { label, value } of ORGANIZATION_FIELDS) {
        await page.getByRole('textbox', { name: label, exact: true }).fill(value);
      }
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Organisasjon', ORGANIZATION_FIELDS);

      await submitNoLoginAndExpectReceipt(page);
      await expectMockRequest('innsending.submitNologin', { avsender: organizationSender(ORGANIZATION_FIELDS) });
    });
  });

  test.describe('Nested organization panel', () => {
    test('submits no-login application with nested organization sender to receipt', async ({
      page,
      expectMockRequest,
    }) => {
      await completeNoLoginIdAndSelectPanel(page, 'Organisasjon nested container');
      for (const { label, value } of NESTED_ORGANIZATION_FIELDS) {
        await page.getByRole('textbox', { name: label, exact: true }).fill(value);
      }
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Organisasjon nested container', NESTED_ORGANIZATION_FIELDS);

      await submitNoLoginAndExpectReceipt(page);
      await expectMockRequest('innsending.submitNologin', {
        avsender: organizationSender(NESTED_ORGANIZATION_FIELDS),
      });
    });
  });

  test.describe('Conditional sender panel', () => {
    test('toggles between organization and person fields', async ({ page }) => {
      await startPaperToSelector(page);
      await page
        .getByRole('radiogroup', { name: /^Velg avsenderpanel/ })
        .getByRole('radio', { name: 'Valgstyrt avsender', exact: true })
        .check();
      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Valgstyrt avsender', exact: true })).toBeVisible();

      const roleSelector = page.getByRole('radiogroup', { name: /^Velg avsendertype/ });
      await expect(roleSelector).toBeVisible();

      for (const { label } of PERSON_FIELDS) {
        await expect(page.getByRole('textbox', { name: label, exact: true })).toHaveCount(0);
      }
      for (const { label } of ORGANIZATION_FIELDS) {
        await expect(page.getByRole('textbox', { name: label, exact: true })).toBeVisible();
      }

      await roleSelector.getByRole('radio', { name: 'Person', exact: true }).check();
      for (const { label } of PERSON_FIELDS) {
        await expect(page.getByRole('textbox', { name: label, exact: true })).toBeVisible();
      }
      for (const { label } of ORGANIZATION_FIELDS) {
        await expect(page.getByRole('textbox', { name: label, exact: true })).toHaveCount(0);
      }

      await roleSelector.getByRole('radio', { name: 'Organisasjon', exact: true }).check();
      for (const { label } of ORGANIZATION_FIELDS) {
        const field = page.getByRole('textbox', { name: label, exact: true });
        await expect(field).toBeVisible();
        await expect(field).toBeEditable();
      }
      for (const { label } of PERSON_FIELDS) {
        await expect(page.getByRole('textbox', { name: label, exact: true })).toHaveCount(0);
      }
    });

    test('submits no-login application with conditional person sender to receipt', async ({
      page,
      expectMockRequest,
    }) => {
      await completeNoLoginIdAndSelectPanel(page, 'Valgstyrt avsender');
      await page
        .getByRole('radiogroup', { name: /^Velg avsendertype/ })
        .getByRole('radio', { name: 'Person', exact: true })
        .check();

      for (const { label, value } of CONDITIONAL_PERSON_FIELDS) {
        await page.getByRole('textbox', { name: label, exact: true }).fill(value);
      }
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Valgstyrt avsender', [
        { label: 'Velg avsendertype', value: 'Person' },
        ...CONDITIONAL_PERSON_FIELDS,
      ]);

      await submitNoLoginAndExpectReceipt(page);
      await expectMockRequest('innsending.submitNologin', { avsender: personSender(CONDITIONAL_PERSON_FIELDS) });
    });

    test.describe('Digital submission method', () => {
      test.beforeEach(async ({ page }) => {
        await visitForm(page, '/fyllut/sender/?sub=digital');
        await page.getByRole('checkbox', { name: INTRO_CONFIRMATION }).check();
        await page.getByRole('button', { name: 'Lagre og fortsett', exact: true }).click();

        await page
          .getByRole('radiogroup', { name: /^Velg avsenderpanel/ })
          .getByRole('radio', { name: 'Valgstyrt avsender', exact: true })
          .check();
        await page.getByRole('button', { name: 'Lagre og fortsett', exact: true }).click();
        await expect(page.getByRole('heading', { name: 'Valgstyrt avsender', exact: true })).toBeVisible();
      });

      test('submits digital application with prefilled person as sender', async ({ page, expectMockRequest }) => {
        await page
          .getByRole('radiogroup', { name: /^Velg avsendertype/ })
          .getByRole('radio', { name: 'Person', exact: true })
          .check();

        for (const { label, value } of PREFILLED_PERSON_FIELDS) {
          await expect(page.getByRole('textbox', { name: label, exact: true })).toHaveValue(value);
        }
        await page.getByRole('button', { name: 'Lagre og fortsett', exact: true }).click();

        await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
        await expectSummaryGroup(page, 'Valgstyrt avsender', [
          { label: 'Velg avsendertype', value: 'Person' },
          ...PREFILLED_PERSON_FIELDS,
        ]);

        const submission = page.waitForResponse(
          (response) =>
            response.request().method() === 'POST' &&
            response.url().includes('/fyllut/api/send-inn/digital-application/'),
        );
        await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
        const response = await submission;
        expect(response.status()).toBe(200);
        await expect(page.getByRole('heading', { name: /Kvittering/ })).toBeVisible();
        await expectMockRequest('innsending.submitDigital', { avsender: personSender(PREFILLED_PERSON_FIELDS) });
      });

      test('submits digital application with organization as sender', async ({ page, expectMockRequest }) => {
        await page
          .getByRole('radiogroup', { name: /^Velg avsendertype/ })
          .getByRole('radio', { name: 'Organisasjon', exact: true })
          .check();

        for (const { label, value } of ORGANIZATION_FIELDS) {
          await page.getByRole('textbox', { name: label, exact: true }).fill(value);
        }
        await page.getByRole('button', { name: 'Lagre og fortsett', exact: true }).click();

        await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
        await expectSummaryGroup(page, 'Valgstyrt avsender', [
          { label: 'Velg avsendertype', value: 'Organisasjon' },
          ...ORGANIZATION_FIELDS,
        ]);

        const submission = page.waitForResponse(
          (response) =>
            response.request().method() === 'POST' &&
            response.url().includes('/fyllut/api/send-inn/digital-application/'),
        );
        await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
        const response = await submission;
        expect(response.status()).toBe(200);
        await expect(page.getByRole('heading', { name: /Kvittering/ })).toBeVisible();
        await expectMockRequest('innsending.submitDigital', { avsender: organizationSender(ORGANIZATION_FIELDS) });
      });
    });
  });

  test.describe('Translation', () => {
    test('translates panel selector, person fields, and conditional sender selector', async ({ page }) => {
      await visitForm(page, '/fyllut/sender?sub=paper&lang=en');
      await page.getByRole('checkbox', { name: INTRO_CONFIRMATION }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Velg avsenderpanel (en)', exact: true })).toBeVisible();
      const selector = page.getByRole('radiogroup', { name: /^Velg avsenderpanel \(en\)/ });
      await selector.getByRole('radio', { name: 'Person (en)', exact: true }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Person (en)', exact: true })).toBeVisible();
      for (const { label } of PERSON_FIELDS) {
        await expect(page.getByRole('textbox', { name: `${label} (en)`, exact: true })).toBeVisible();
      }

      await page.getByRole('button', { name: 'Previous step', exact: true }).click();
      await selector.getByRole('radio', { name: 'Valgstyrt avsender (en)', exact: true }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Valgstyrt avsender (en)', exact: true })).toBeVisible();
      const roleSelector = page.getByRole('radiogroup', { name: /^Velg avsendertype \(en\)/ });
      await expect(roleSelector.getByRole('radio', { name: 'Person (en)', exact: true })).toBeVisible();
      await expect(roleSelector.getByRole('radio', { name: 'Organisasjon (en)', exact: true })).toBeVisible();
    });
  });
});
