import { expect, test } from '../../fixtures/test';
import { nextStep, saveAndContinue, showAllSteps, visitForm } from '../../helpers/form';

const TINY_JPEG = Buffer.from(
  '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
  'base64',
);

const SELF_DECLARATION_ERROR = 'Du må bekrefte at du vil svare så riktig som du kan.';

test.describe('Intro page', () => {
  test.describe('Paper submission', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/intropagepaper?sub=paper');
    });

    test('shows validation error when selfDeclaration is not checked', async ({ page }) => {
      await nextStep(page);
      await expect(page.getByText(SELF_DECLARATION_ERROR)).toBeVisible();
      await expect(page.getByRole('link', { name: 'Dine opplysninger', exact: true })).toHaveCount(0);
    });

    test('starts the form when selfDeclaration is checked', async ({ page }) => {
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);
      await expect(page.getByText(SELF_DECLARATION_ERROR)).toHaveCount(0);
      await showAllSteps(page);
      await expect(page.getByRole('link', { name: 'Dine opplysninger', exact: true })).toBeVisible();
    });

    test('renders privacy link inside data disclosure and hides standalone privacy section', async ({ page }) => {
      await expect(page.getByRole('button', { name: 'Hvordan vi behandler personopplysninger' })).toHaveCount(0);
      await page.getByRole('button', { name: 'Informasjon vi henter om deg' }).click();
      await expect(page.getByText(/Du kan lese mer om/)).toBeVisible();
      const privacyLink = page.getByRole('link', { name: /hvordan Nav behandler personopplysninger på nav\.no/i });
      await expect(privacyLink).toHaveAttribute('href', 'https://www.nav.no/personvernerklaering');
      await expect(privacyLink).toHaveAttribute('target', '_blank');
    });
  });

  test.describe('Summary page self-declaration guard', () => {
    test('blocks continuing until selfDeclaration is checked and links back to the intro page', async ({ page }) => {
      await visitForm(page, '/fyllut/intropagepaper/oppsummering?sub=paper');
      await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();

      await page.getByRole('button', { name: 'Instruksjoner for innsending' }).click();
      await expect(page).toHaveURL(/\/intropagepaper\/oppsummering/);

      await page.getByTestId('error-summary').getByRole('link', { name: SELF_DECLARATION_ERROR }).click();

      await expect(page).not.toHaveURL(/oppsummering/);
      const checkbox = page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ });
      await expect(checkbox).toBeFocused();
      await expect(page.getByText(SELF_DECLARATION_ERROR)).toBeVisible();

      await checkbox.check();
      await expect(page.getByText(SELF_DECLARATION_ERROR)).toHaveCount(0);
    });
  });

  test.describe('Digital no login', () => {
    test('displays the deadline by which the user must complete the application', async ({ page }) => {
      await visitForm(page, '/fyllut/intropagedigitalnologindeadline/legitimasjon?sub=digitalnologin');
      await expect(page.getByRole('heading', { name: 'Legitimasjon' })).toBeVisible();

      await page
        .getByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' })
        .getByRole('radio', { name: 'Norsk pass' })
        .check();

      const upload = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' &&
          response.url().includes('/fyllut/api/send-inn/nologin-application/attachments/personal-id'),
      );
      const [fileChooser] = await Promise.all([
        page.waitForEvent('filechooser'),
        page.getByRole('button', { name: 'Velg fil', exact: true }).click(),
      ]);
      await fileChooser.setFiles({ name: 'id-billy-bruker.jpg', mimeType: 'image/jpeg', buffer: TINY_JPEG });
      expect((await upload).status()).toBe(201);

      await nextStep(page);

      await expect(page.getByRole('heading', { name: /Introduksjon/ })).toBeVisible();
      await expect(page.getByText(/Du må fullføre innen kl\. \d\d\.\d\d/)).toBeVisible();
    });
  });

  test.describe('Paper no cover page', () => {
    test('renders intro page directly when only paper-no-cover-page is supported', async ({ page }) => {
      await visitForm(page, '/fyllut/intropageonlypapernocoverpage');
      await expect(page.getByRole('heading', { name: 'Introduksjon' })).toBeVisible();
      await expect(
        page.getByText('Etter utfylling må du laste ned det ferdig utfylte skjemaet som en pdf-fil.'),
      ).toBeVisible();
      await expect(page.getByRole('link', { name: 'Send digitalt' })).toHaveCount(0);
      await expect(page.getByRole('link', { name: 'Send i posten' })).toHaveCount(0);
    });
  });

  test.describe('Submission type combinations', () => {
    test('renders submission method selector for paper, digital and paper-no-cover-page', async ({ page }) => {
      await visitForm(page, '/fyllut/intropagemultiplesubtypes');
      await expect(page.getByRole('link', { name: 'Send digitalt' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Send i posten' })).toBeVisible();
    });

    test('renders paper intro page for multi-subtype form', async ({ page }) => {
      await visitForm(page, '/fyllut/intropagemultiplesubtypes?sub=paper');
      await expect(page.getByRole('heading', { name: 'Introduksjon' })).toBeVisible();
      await expect(page.getByText('Du må fylle ut skjemaet digitalt, og så sende det i posten.')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Vi lagrer svar underveis' })).toHaveCount(0);

      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Dine opplysninger' })).toBeVisible();
    });

    test('renders digital intro page for multi-subtype form', async ({ page }) => {
      await visitForm(page, '/fyllut/intropagemultiplesubtypes?sub=digital');
      await expect(page.getByRole('heading', { name: 'Introduksjon' })).toBeVisible();

      await page.getByRole('button', { name: 'Vi lagrer svar underveis' }).click();
      await expect(page.getByText(/Vi lagrer et utkast av skjemaet automatisk/)).toBeVisible();

      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await saveAndContinue(page);
      await expect(page.getByRole('heading', { name: 'Dine opplysninger' })).toBeVisible();
    });

    test('renders intro page directly when staticpdf and paper-no-cover-page are combined', async ({ page }) => {
      await visitForm(page, '/fyllut/intropagepapernocoverpagestaticpdf');
      await expect(page.getByRole('heading', { name: 'Introduksjon' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Send digitalt' })).toHaveCount(0);
      await expect(page.getByRole('link', { name: 'Send i posten' })).toHaveCount(0);
    });
  });
});
