import type { Page } from '@playwright/test';
import { expect, skipUnlessBuilt, test } from '../../fixtures/test';
import { componentByKey, nextStep, saveAndContinue, showAllSteps, visitForm } from '../../helpers/form';
import { PENDING_EN_DRAFT_ID, PUBLISHED_EN_DRAFT_ID, PUBLISHED_NN_DRAFT_ID } from './mocks';

const languageSelect = (page: Page) => page.getByRole('combobox', { name: /^(Choose language|Velg språk|Vel språk)$/ });

test.describe('Translations', () => {
  test.describe('Change translations based on URL params', () => {
    test('defaults to bokmål', async ({ page }) => {
      await visitForm(page, '/fyllut/translationcypress101/veiledning');
      await expect(languageSelect(page)).toHaveValue('nb');
    });

    test('selects bokmål with lang=nb-NO', async ({ page }) => {
      await visitForm(page, '/fyllut/translationcypress101/veiledning?lang=nb-NO');
      await expect(languageSelect(page)).toHaveValue('nb');
    });

    test('selects nynorsk with lang=nn-NO', async ({ page }) => {
      await visitForm(page, '/fyllut/translationcypress101/veiledning?lang=nn-NO');
      await expect(languageSelect(page)).toHaveValue('nn');
    });

    test('selects english with lang=en', async ({ page }) => {
      await visitForm(page, '/fyllut/translationcypress101/skjema?lang=en');
      await expect(languageSelect(page)).toHaveValue('en');
    });
  });

  test.describe('Change translation language', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/translationcypress101/skjema?sub=paper');
    });

    test('switches to english and back to norwegian', async ({ page }) => {
      await expect(page.getByRole('heading', { name: 'Veiledning' })).toBeVisible();
      await languageSelect(page).selectOption('en');
      await expect(page.getByRole('heading', { name: 'Guidance' })).toBeVisible();
      await languageSelect(page).selectOption('nb');
      await expect(page.getByRole('heading', { name: 'Veiledning' })).toBeVisible();
    });

    test('retains selected language on navigation', async ({ page }) => {
      await expect(page.getByRole('heading', { name: 'Veiledning' })).toBeVisible();
      await languageSelect(page).selectOption('en');
      await expect(page.getByRole('heading', { name: 'Guidance' })).toBeVisible();
      await nextStep(page);

      await expect(languageSelect(page)).toHaveValue('en');
      await expect(page.getByRole('heading', { name: 'Your information' })).toBeVisible();

      await page.getByRole('combobox', { name: 'Title' }).click();
      await page.getByRole('option', { name: 'Mr', exact: true }).click();
      await page.getByRole('textbox', { name: 'First name' }).fill('Cyp');
      await page.getByRole('textbox', { name: 'Last name' }).fill('Ress');
      await page
        .getByRole('radiogroup', { name: /Do you have a Norwegian national identification number or d number/ })
        .getByRole('radio', { name: 'Yes' })
        .check();
      await page.getByRole('textbox', { name: 'Norwegian national identification / D number' }).fill('20905995783');
      await page.getByRole('textbox', { name: 'Velg måned' }).fill('02.2022');

      await nextStep(page);

      await expect(languageSelect(page)).toHaveValue('en');
      await expect(page.getByRole('heading', { name: 'Attachments' })).toBeVisible();
      await page
        .getByRole('radiogroup', { name: /Other documentation/ })
        .getByRole('radio', { name: 'No, I have no additional documentation to attach' })
        .check();
      await nextStep(page);

      await expect(languageSelect(page)).toHaveValue('en');
      await expect(page.getByRole('heading', { name: 'Summary' })).toBeVisible();
    });

    test('stays on current panel when changing language', async ({ page }) => {
      await showAllSteps(page);

      await page.getByRole('link', { name: 'Dine opplysninger', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Dine opplysninger' })).toBeVisible();
      await languageSelect(page).selectOption('en');
      await expect(page.getByRole('heading', { name: 'Your information' })).toBeVisible();

      await page.getByRole('link', { name: 'Attachments', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Attachments' })).toBeVisible();
      await languageSelect(page).selectOption('nb');
      await expect(page.getByRole('heading', { name: 'Vedlegg' })).toBeVisible();

      await page.getByRole('link', { name: 'Dine opplysninger', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Dine opplysninger' })).toBeVisible();
    });
  });

  test('applies translateHTMLTemplate override', async ({ page }) => {
    await visitForm(page, '/fyllut/translationcypress101/skjema?sub=paper');
    await languageSelect(page).selectOption('en');
    await nextStep(page);

    await expect(componentByKey(page, 'eksempelOversettelse1')).toContainText('Example correct translation');
  });

  test.describe('Unpublished language in URL param', () => {
    test.beforeEach(skipUnlessBuilt);

    test('removes lang when the language is not published', async ({ page }) => {
      await visitForm(page, '/fyllut/translationunpublishedlanguage/skjema?sub=paper&lang=en');
      const current = new URL(page.url());
      expect(current.pathname).toBe('/fyllut/translationunpublishedlanguage/skjema');
      expect(current.search).toBe('?sub=paper');
      await expect(languageSelect(page)).toHaveValue('nb');
      await expect(page.getByRole('heading', { name: 'Veiledning' })).toBeVisible();
    });

    test('keeps lang when the language is published', async ({ page }) => {
      await visitForm(page, '/fyllut/translationunpublishedlanguage/skjema?sub=paper&lang=nn-NO');
      await expect(languageSelect(page)).toHaveValue('nn');
      expect(new URL(page.url()).search).toBe('?sub=paper&lang=nn-NO');
    });

    test('removes repeated lang parameters', async ({ page }) => {
      await visitForm(page, '/fyllut/translationunpublishedlanguage/skjema?sub=paper&lang=en&lang=en');
      expect(new URL(page.url()).search).toBe('?sub=paper');
      await expect(languageSelect(page)).toHaveValue('nb');
      await expect(page.getByRole('heading', { name: 'Veiledning' })).toBeVisible();
    });
  });

  test.describe('Resuming the saved language', () => {
    const resumeCases = [
      {
        formPath: 'translationsavedlanguage',
        draftId: PUBLISHED_EN_DRAFT_ID,
        savedLanguage: 'en',
        expectedLanguage: 'nb',
        status: 'published',
      },
      {
        formPath: 'translationsavedlanguage',
        draftId: PUBLISHED_NN_DRAFT_ID,
        savedLanguage: 'nn',
        expectedLanguage: 'nn',
        status: 'published',
      },
      {
        formPath: 'translationsavedlanguagepending',
        draftId: PENDING_EN_DRAFT_ID,
        savedLanguage: 'en',
        expectedLanguage: 'en',
        status: 'pending',
      },
    ];

    for (const { formPath, draftId, savedLanguage, expectedLanguage, status } of resumeCases) {
      test(`resumes ${savedLanguage} as ${expectedLanguage} for a ${status} form without losing answers`, async ({
        page,
      }) => {
        const getDraft = page.waitForResponse(
          (response) =>
            response.request().method() === 'GET' && response.url().includes(`/fyllut/api/send-inn/soknad/${draftId}`),
        );
        await visitForm(page, `/fyllut/${formPath}/skjema?sub=digital&innsendingsId=${draftId}`);
        expect((await getDraft).status()).toBe(200);

        await expect(languageSelect(page)).toHaveValue(expectedLanguage);
        await expect(page.getByRole('textbox', { name: /Din forklaring|Your explanation/ })).toHaveValue(
          'Saved answer',
        );

        await expect
          .poll(() => {
            const params = new URL(page.url()).searchParams;
            return {
              sub: params.get('sub'),
              innsendingsId: params.get('innsendingsId'),
              lang: params.get('lang'),
            };
          })
          .toEqual({
            sub: 'digital',
            innsendingsId: draftId,
            lang: expectedLanguage === 'nb' ? null : expectedLanguage,
          });

        const saveDraft = page.waitForResponse(
          (response) => response.request().method() === 'PUT' && response.url().includes('/fyllut/api/send-inn/soknad'),
        );
        await saveAndContinue(page);
        const saveResponse = await saveDraft;
        expect(saveResponse.ok()).toBeTruthy();

        const payload = saveResponse.request().postDataJSON() as {
          language: string;
          submission: { data: { explanation: string } };
        };
        expect(payload.language).toBe(expectedLanguage);
        expect(payload.submission.data.explanation).toBe('Saved answer');
      });
    }
  });

  test('shows error page when URL is invalid', async ({ page }) => {
    await page.goto('/fyllut/&#cypress101/skjema?sub=paper');
    await expect(page.getByRole('heading', { name: 'Beklager, fant ikke siden' })).toBeVisible();
  });
});
