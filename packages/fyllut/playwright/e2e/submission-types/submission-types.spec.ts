import type { Page } from '@playwright/test';
import { expect, skipUnlessBuilt, test } from '../../fixtures/test';
import {
  editSummaryGroup,
  expectSummaryGroup,
  nextStep,
  saveAndContinue,
  showAllSteps,
  visitForm,
} from '../../helpers/form';

const DIGITAL_LOGGED_IN_LINK = 'Send digitalt';
const DIGITAL_LINK = 'Logg inn og send digitalt';
const DIGITAL_NO_LOGIN_LINK = 'Send digitalt uten å logge inn';
const NO_LOGIN_LINK = 'Kan ikke logge inn';
const PAPER_LINK = 'Send i posten';

const assertDigitalLinksAbsent = async (page: Page) => {
  await expect(page.getByRole('link', { name: DIGITAL_LINK, exact: true })).toHaveCount(0);
  await expect(page.getByRole('link', { name: DIGITAL_LOGGED_IN_LINK, exact: true })).toHaveCount(0);
};

test.describe('Submission Type', () => {
  test.describe('Type: Paper', () => {
    test('shows custom text on the PDF download button', async ({ page }) => {
      await visitForm(page, '/fyllut/submissiontypescustomdownload?sub=paper');

      await nextStep(page);
      await page.getByRole('textbox', { name: 'Tekstfelt' }).fill('test');
      await nextStep(page);
      await page.getByRole('button', { name: 'Instruksjoner for innsending' }).click();

      await expect(page.getByRole('button', { name: 'Last ned fullmaktsskjema' })).toBeVisible();
    });

    test.describe('Intro page', () => {
      test.beforeEach(async ({ page }) => {
        await visitForm(page, '/fyllut/submissiontypespaper?sub=paper');
      });

      test('renders attachment links when vedleggskjema field exists', async ({ page }) => {
        await nextStep(page);
        await page.getByRole('textbox', { name: 'Tekstfelt' }).fill('test');
        await nextStep(page);

        await page
          .getByRole('radiogroup', { name: 'Nav skjema test' })
          .getByLabel('Jeg legger det ved dette skjemaet')
          .check();
        await page
          .getByRole('radiogroup', { name: /Annen dokumentasjon/ })
          .getByLabel('Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved')
          .check();
        await nextStep(page);

        await page.getByRole('button', { name: 'Instruksjoner for innsending' }).click();

        await expect(page.getByText('Her er litt forklaring')).toHaveCount(0);
        const attachmentLink = page.getByRole('link', { name: /Nav skjema test/ });
        await expect(attachmentLink).toHaveAttribute('href', '/fyllut/nav100754?sub=papernocoverpage');
        await expect(attachmentLink).toHaveAttribute('target', '_blank');
      });

      test('shows attachments in stepper', async ({ page }) => {
        await nextStep(page);
        await showAllSteps(page);
        await expect(page.getByRole('link', { name: 'Vedlegg', exact: true })).toBeVisible();
      });
    });

    test('shows error when using digital submission type on paper-only form', async ({ page }) => {
      let createDraftCalls = 0;
      page.on('request', (request) => {
        if (request.method() === 'POST' && request.url().includes('/fyllut/api/send-inn/soknad')) {
          createDraftCalls += 1;
        }
      });

      await visitForm(page, '/fyllut/submissiontypespaper?sub=digital');
      await expect(page.getByRole('heading', { name: 'Ugyldig innsendingsvalg' })).toBeVisible();
      expect(createDraftCalls).toBe(0);
      expect(page.url()).not.toContain('innsendingsId');
    });

    test('adds sub=paper when missing', async ({ page }) => {
      skipUnlessBuilt();
      await visitForm(page, '/fyllut/submissiontypespaper');
      expect(page.url()).toContain('sub=paper');
    });
  });

  test.describe('Type: Digital', () => {
    test('shows link to attachments panel', async ({ page }) => {
      await visitForm(page, '/fyllut/submissiontypesdigital?sub=digital');
      await saveAndContinue(page);
      await showAllSteps(page);
      await expect(page.getByRole('link', { name: 'Vedlegg', exact: true })).toBeVisible();
    });

    test('shows error when using paper submission type on digital-only form', async ({ page }) => {
      await visitForm(page, '/fyllut/submissiontypesdigital?sub=paper');
      await expect(page.getByRole('heading', { name: 'Ugyldig innsendingsvalg' })).toBeVisible();
    });

    test('adds sub=digital when missing', async ({ page }) => {
      skipUnlessBuilt();
      await visitForm(page, '/fyllut/submissiontypesdigital');
      expect(page.url()).toContain('sub=digital');
    });
  });

  test.describe('Type: Digital No Login', () => {
    test('goes to upload page', async ({ page }) => {
      skipUnlessBuilt();
      await visitForm(page, '/fyllut/submissiontypesdigitalnologin?sub=digitalnologin');
      await expect(page.getByRole('heading', { name: 'Legitimasjon' })).toBeVisible();
    });

    test('shows error when using paper submission type on digital-no-login-only form', async ({ page }) => {
      await visitForm(page, '/fyllut/submissiontypesdigitalnologin?sub=paper');
      await expect(page.getByRole('heading', { name: 'Ugyldig innsendingsvalg' })).toBeVisible();
    });

    test('adds sub=digitalnologin when missing', async ({ page }) => {
      skipUnlessBuilt();
      await visitForm(page, '/fyllut/submissiontypesdigitalnologin');
      expect(page.url()).toContain('sub=digitalnologin');
    });
  });

  test.describe('Type: Digital and Paper', () => {
    test.describe('Intro page', () => {
      test.beforeEach(async ({ page }) => {
        await visitForm(page, '/fyllut/submissiontypespaperdigital');
      });

      test('switches between paper and digital', async ({ page }) => {
        await expect(page.getByRole('link', { name: DIGITAL_LOGGED_IN_LINK })).toBeVisible();
        await expect(page.getByRole('link', { name: PAPER_LINK })).toBeVisible();

        await page.getByRole('link', { name: PAPER_LINK }).click();
        await expect(page).toHaveURL(/sub=paper/);

        await page.goBack();
        await page.getByRole('link', { name: DIGITAL_LOGGED_IN_LINK }).click();
        await expect(page).toHaveURL(/sub=digital/);
      });

      test('selects paper', async ({ page }) => {
        await page.getByRole('link', { name: PAPER_LINK }).click();
        await nextStep(page);
        expect(page.url()).toContain('sub=paper');

        await page.getByRole('textbox', { name: 'Tekstfelt' }).fill('asdf');
        await nextStep(page);

        await page
          .getByRole('radiogroup', { name: /Annen dokumentasjon/ })
          .getByLabel('Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved')
          .check();
        await nextStep(page);

        await page.getByRole('button', { name: 'Instruksjoner for innsending' }).click();
        await expect(page.getByRole('button', { name: 'Last ned skjema' })).toBeVisible();
      });

      test('selects digital', async ({ page }) => {
        await page.getByRole('link', { name: DIGITAL_LOGGED_IN_LINK }).click();
        await saveAndContinue(page);
        expect(page.url()).toContain('sub=digital');

        await page.getByRole('textbox', { name: 'Tekstfelt' }).fill('asdf');
        await saveAndContinue(page);

        await expect(page.getByRole('button', { name: 'Lagre og fortsett' })).toBeVisible();
      });
    });

    test('redirects to intro page when sub is missing on a step URL', async ({ page }) => {
      skipUnlessBuilt();
      await visitForm(page, '/fyllut/submissiontypespaperdigital/dineOpplysninger');

      await expect(page.getByRole('heading', { name: 'Dine opplysninger' })).toHaveCount(0);
      await expect(page.getByRole('link', { name: DIGITAL_LOGGED_IN_LINK })).toBeVisible();
      await expect(page.getByRole('link', { name: PAPER_LINK })).toBeVisible();
    });
  });

  test.describe('Type: Digital and Digital No Login', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/submissiontypesdigitaldigitalnologin');
    });

    test('shows the correct link panels', async ({ page }) => {
      await expect(page.getByRole('link', { name: DIGITAL_LOGGED_IN_LINK, exact: true })).toBeVisible();
      await expect(page.getByRole('link', { name: NO_LOGIN_LINK })).toHaveCount(0);
      await expect(page.getByRole('link', { name: DIGITAL_NO_LOGIN_LINK })).toBeVisible();
      await expect(page.getByRole('link', { name: PAPER_LINK })).toHaveCount(0);
    });

    test('selects digital no login', async ({ page }) => {
      await page.getByRole('link', { name: DIGITAL_NO_LOGIN_LINK }).click();
      await expect(page.getByRole('heading', { name: 'Legitimasjon' })).toBeVisible();
      expect(page.url()).toContain('sub=digitalnologin');
    });

    test('selects digital', async ({ page }) => {
      await page.getByRole('link', { name: DIGITAL_LOGGED_IN_LINK, exact: true }).click();
      await saveAndContinue(page);
      expect(page.url()).toContain('sub=digital');
    });
  });

  test.describe('Type: Paper and Digital No Login', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/submissiontypespapernologin');
    });

    test('shows the correct link panels', async ({ page }) => {
      await assertDigitalLinksAbsent(page);
      await expect(page.getByRole('link', { name: NO_LOGIN_LINK })).toHaveCount(0);
      await expect(page.getByRole('link', { name: DIGITAL_NO_LOGIN_LINK })).toBeVisible();
      await expect(page.getByRole('link', { name: PAPER_LINK })).toBeVisible();
    });

    test('selects paper', async ({ page }) => {
      await page.getByRole('link', { name: PAPER_LINK }).click();
      await nextStep(page);
      expect(page.url()).toContain('sub=paper');
    });

    test('selects digital no login', async ({ page }) => {
      await page.getByRole('link', { name: DIGITAL_NO_LOGIN_LINK }).click();
      await expect(page.getByRole('heading', { name: 'Legitimasjon' })).toBeVisible();
      expect(page.url()).toContain('sub=digitalnologin');
    });
  });

  test.describe('Type: Digital, Digital No Login and Paper', () => {
    test('toggles between login and no-login submission options', async ({ page }) => {
      await visitForm(page, '/fyllut/submissiontypespaperdigitalnologin');

      await expect(page.getByRole('link', { name: DIGITAL_LOGGED_IN_LINK })).toBeVisible();
      await expect(page.getByRole('link', { name: NO_LOGIN_LINK })).toBeVisible();
      await expect(page.getByRole('link', { name: DIGITAL_NO_LOGIN_LINK })).toHaveCount(0);
      await expect(page.getByRole('link', { name: PAPER_LINK })).toHaveCount(0);

      await page.getByRole('link', { name: NO_LOGIN_LINK }).click();

      await expect(page.getByRole('heading', { name: NO_LOGIN_LINK })).toBeVisible();
      await expect(
        page.getByRole('heading', { name: 'Submission types paper digital and digital no login form' }),
      ).toBeVisible();
      await assertDigitalLinksAbsent(page);
      await expect(page.getByRole('link', { name: NO_LOGIN_LINK })).toHaveCount(0);
      await expect(page.getByRole('link', { name: DIGITAL_NO_LOGIN_LINK })).toBeVisible();
      await expect(page.getByRole('link', { name: PAPER_LINK })).toBeVisible();

      await page.getByRole('button', { name: 'Send inn på en annen måte' }).click();

      await expect(page.getByRole('heading', { name: NO_LOGIN_LINK })).toHaveCount(0);
      await expect(
        page.getByRole('heading', { name: 'Submission types paper digital and digital no login form' }),
      ).toBeVisible();
      await expect(page.getByRole('link', { name: DIGITAL_LOGGED_IN_LINK })).toBeVisible();
      await expect(page.getByRole('link', { name: NO_LOGIN_LINK })).toBeVisible();
      await expect(page.getByRole('link', { name: DIGITAL_NO_LOGIN_LINK })).toHaveCount(0);
      await expect(page.getByRole('link', { name: PAPER_LINK })).toHaveCount(0);
    });
  });

  test.describe('Type: None', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/submissiontypesnone');
    });

    test('only allows user to continue from summary page if form is valid', async ({ page }) => {
      await nextStep(page);
      expect(page.url()).not.toContain('?');

      await showAllSteps(page);
      await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();

      await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Send til Nav' })).toHaveCount(0);

      await editSummaryGroup(page, 'Dine opplysninger');
      await page.getByRole('textbox', { name: 'Tekstfelt' }).fill('asdf');
      await nextStep(page);

      await page
        .getByRole('radiogroup', { name: 'Nav skjema test' })
        .getByLabel('Jeg legger det ved dette skjemaet')
        .check();
      await page
        .getByRole('radiogroup', { name: /Annen dokumentasjon/ })
        .getByLabel('Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved')
        .check();
      await nextStep(page);

      await expectSummaryGroup(page, 'Dine opplysninger', [{ label: 'Tekstfelt', value: 'asdf' }]);
      await page.getByRole('button', { name: 'Instruksjoner for innsending' }).click();
      await expect(page.getByRole('button', { name: 'Last ned skjema' })).toBeVisible();
    });

    test('shows submission explanation on download instructions page', async ({ page }) => {
      await nextStep(page);
      await page.getByRole('textbox', { name: 'Tekstfelt' }).fill('test');
      await nextStep(page);

      await page
        .getByRole('radiogroup', { name: 'Nav skjema test' })
        .getByLabel('Jeg legger det ved dette skjemaet')
        .check();
      await page
        .getByRole('radiogroup', { name: /Annen dokumentasjon/ })
        .getByLabel('Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved')
        .check();
      await nextStep(page);

      await page.getByRole('button', { name: 'Instruksjoner for innsending' }).click();
      await expect(page.getByText('Her er litt forklaring')).toBeVisible();
    });

    test('shows attachments in stepper', async ({ page }) => {
      await nextStep(page);
      await showAllSteps(page);
      await expect(page.getByRole('link', { name: 'Vedlegg', exact: true })).toBeVisible();
    });

    test('redirects when non-supported sub is manually set in URL', async ({ page }) => {
      skipUnlessBuilt();
      await visitForm(page, '/fyllut/submissiontypesnone?sub=digital');
      await expect(page.getByRole('heading', { name: 'Introduksjon' })).toBeVisible();
      expect(page.url()).not.toContain('sub=');
    });

    test('does not add sub if missing', async ({ page }) => {
      skipUnlessBuilt();
      await visitForm(page, '/fyllut/submissiontypesnone');
      expect(page.url()).not.toContain('sub=');
    });
  });

  test.describe('Type: Static PDF and Paper No Cover Page', () => {
    const formPath = 'submissiontypespapernocoverpagestaticpdf';

    test('allows filling and downloading through the no-cover-page flow', async ({ page }) => {
      await visitForm(page, `/fyllut/${formPath}`);

      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);
      await page.getByRole('textbox', { name: 'Tekstfelt' }).fill('test');
      await page.getByLabel('Jeg ettersender dokumentasjonen senere').check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
      await page.getByRole('button', { name: 'Instruksjoner for innsending' }).click();
      await expect(page).toHaveURL(new RegExp(`/${formPath}/ingen-innsending`));

      const download = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' && response.url().includes('/fyllut/api/documents/application'),
      );
      await page.getByRole('button', { name: 'Last ned skjema' }).click();
      const response = await download;
      expect(response.status()).toBe(200);
      const body = response.request().postDataJSON() as { submission: string };
      expect(JSON.parse(body.submission).data.tekstfelt).toBe('test');
    });

    test('allows filling and downloading through the static-pdf flow', async ({ page }) => {
      const getStaticPdf = page.waitForResponse(
        (response) =>
          response.request().method() === 'GET' && response.url().includes(`/fyllut/api/forms/${formPath}/static-pdfs`),
      );
      await visitForm(page, `/fyllut/${formPath}/pdf`);
      expect((await getStaticPdf).status()).toBe(200);

      await page.getByRole('textbox', { name: /Fødselsnummer eller d-nummer/ }).fill('08842748500');
      await page.getByRole('checkbox', { name: 'Vedlegg 1' }).check();
      await page.getByRole('link', { name: /Fortsett/ }).click();

      const downloadStaticPdf = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' &&
          response.url().includes(`/fyllut/api/forms/${formPath}/static-pdfs/`),
      );
      await page.getByRole('button', { name: 'Last ned skjema' }).click();
      const response = await downloadStaticPdf;
      expect(response.status()).toBe(200);
      expect(
        (response.request().postDataJSON() as { user?: { nationalIdentityNumber?: string } })?.user
          ?.nationalIdentityNumber,
      ).toBe('08842748500');
      expect(typeof ((await response.json()) as { pdfBase64?: unknown })?.pdfBase64).toBe('string');
    });
  });

  test('preserves existing search params when choosing submission type', async ({ page }) => {
    await visitForm(page, '/fyllut/submissiontypespaperdigital?lang=en');
    await page.getByRole('link', { name: /Send i posten|Send by post/ }).click();
    await expect(page).toHaveURL(/\/fyllut\/submissiontypespaperdigital\?lang=en&sub=paper/);
  });
});
