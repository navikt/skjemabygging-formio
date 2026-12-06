import type { Page } from '@playwright/test';
import { expect, test } from '../../fixtures/test';
import { nextStep, previousStep, showAllSteps, visitForm } from '../../helpers/form';

const errorSummaryHeading = (page: Page) =>
  page.getByRole('heading', { level: 2, name: 'For å gå videre må du rette opp følgende:', exact: true });

const clickDownloadInstructions = async (page: Page) => {
  await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
};

test.describe('Focus handling', () => {
  test.describe('Set focus on heading', () => {
    test('focuses panel headings across next, previous, intro, and summary navigation', async ({ page }) => {
      await visitForm(page, '/fyllut/focushandling/barnSomSoknadenGjelderFor?sub=paper');

      await page.getByRole('textbox', { name: 'Fornavn' }).fill('Gaute');
      await page
        .getByRole('radiogroup', { name: 'Trenger barnet briller?' })
        .getByRole('radio', { name: 'Ja' })
        .check();
      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Levering' })).toBeFocused();

      await previousStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Barn som søknaden gjelder for' })).toBeFocused();

      await previousStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Veiledning' })).toBeFocused();

      await showAllSteps(page);
      await page.getByRole('link', { name: 'Introduksjon', exact: true }).click();
      await expect(page.getByRole('heading', { level: 2, name: 'Introduksjon' })).toBeFocused();

      await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeFocused();
    });
  });

  test.describe('Datagrid', () => {
    test('keeps focus on toggled radio option when conditional content mounts and unmounts', async ({ page }) => {
      await visitForm(page, '/fyllut/focushandling/barnSomSoknadenGjelderFor?sub=paper');

      await page.getByRole('textbox', { name: 'Fornavn' }).fill('Klara');
      const glassesGroup = page.getByRole('radiogroup', { name: 'Trenger barnet briller?' });
      const yesRadio = glassesGroup.getByRole('radio', { name: 'Ja' });
      const noRadio = glassesGroup.getByRole('radio', { name: 'Nei' });

      await yesRadio.click();
      await expect(page.getByText('Her vises en informasjonstekst.')).toBeVisible();
      await expect(yesRadio).toBeFocused();

      await noRadio.click();
      await expect(page.getByText('Her vises en informasjonstekst.')).toHaveCount(0);
      await expect(noRadio).toBeFocused();

      await yesRadio.click();
      await expect(page.getByText('Her vises en informasjonstekst.')).toBeVisible();
      await expect(yesRadio).toBeFocused();

      await noRadio.click();
      await expect(page.getByText('Her vises en informasjonstekst.')).toHaveCount(0);
      await expect(noRadio).toBeFocused();
    });

    test('keeps text field focus after conditional alert appears', async ({ page }) => {
      await visitForm(page, '/fyllut/focushandling/levering?sub=paper');

      const recipientInput = page.getByRole('textbox', { name: 'Mottakers fornavn' });
      await recipientInput.fill('Maximillian');
      await expect(page.getByText('Fornavn er for langt og vil ikke vises i sin helhet.')).toBeVisible();
      await expect(recipientInput).toBeFocused();
    });
  });

  test.describe('Error summary', () => {
    test('focuses error summary heading on repeated next clicks without aria-live', async ({ page }) => {
      await visitForm(page, '/fyllut/focushandling/levering?sub=paper');
      await nextStep(page);

      const heading = errorSummaryHeading(page);
      await expect(heading).toBeVisible();
      await expect(heading).toBeFocused();
      const ariaLive = await heading.evaluate((el) => el.parentElement?.getAttribute('aria-live'));
      expect(ariaLive).toBeNull();

      const nextButton = page.getByRole('button', { name: 'Neste steg', exact: true });
      await nextButton.focus();
      await nextButton.click();
      await expect(heading).toBeFocused();
    });

    test('focuses each errored component from error summary links and clears summary once fixed', async ({ page }) => {
      await visitForm(page, '/fyllut/focushandling/levering?sub=paper');

      const deliveryGroup = page.getByRole('radiogroup', { name: 'Hvordan vil du ha pakken levert?' });
      const doorRadio = deliveryGroup.getByRole('radio', { name: 'På døra' });
      await doorRadio.click();
      const housingGroup = page.getByRole('radiogroup', { name: 'Hvilken type bolig bor du i?' });
      await expect(housingGroup).toBeVisible();
      await expect(doorRadio).toBeFocused();

      await nextStep(page);
      await expect(page.getByRole('link', { name: /^Du må fylle ut: / })).toHaveText([
        'Du må fylle ut: Mottakers fornavn',
        'Du må fylle ut: Hvilken type bolig bor du i?',
      ]);

      await page.getByRole('link', { name: 'Du må fylle ut: Hvilken type bolig bor du i?', exact: true }).click();
      await expect(housingGroup).toBeFocused();
      await housingGroup.getByRole('radio', { name: 'Rekkehus' }).click();

      await page.getByRole('link', { name: 'Du må fylle ut: Mottakers fornavn', exact: true }).click();
      const recipientInput = page.getByRole('textbox', { name: 'Mottakers fornavn' });
      await expect(recipientInput).toBeFocused();
      await recipientInput.fill('Max');

      await expect(errorSummaryHeading(page)).toHaveCount(0);
      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();
    });
  });

  test.describe('One-time field focus', () => {
    const openSummaryErrors = async (page: Page) => {
      await visitForm(page, '/fyllut/focushandlingerrorfocus/oppsummering?sub=paper');
      await clickDownloadInstructions(page);
    };

    test('preserves focus during conditional changes and restores heading focus across next, back, and stepper navigation', async ({
      page,
    }) => {
      await openSummaryErrors(page);
      await page.getByRole('link', { name: 'Du må fylle ut: Answer', exact: true }).click();

      const answerInput = page.getByRole('textbox', { name: 'Answer' });
      await expect(answerInput).toBeFocused();
      await expect(page).not.toHaveURL(/#/);
      const historyUsr = await page.evaluate(
        () => (window.history.state as { usr?: Record<string, unknown> } | null)?.usr,
      );
      expect(historyUsr ?? {}).not.toHaveProperty('focusId');
      await answerInput.fill('My answer');

      const showDetails = page.getByRole('checkbox', { name: /^Show details/ });
      await showDetails.click();
      await expect(page.getByRole('textbox', { name: /^Details/ })).toBeVisible();
      await expect(showDetails).toBeFocused();
      await page.getByRole('radio', { name: 'First choice' }).check();

      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Follow-up' })).toBeFocused();

      await previousStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Answers' })).toBeFocused();
      await expect(answerInput).toHaveValue('My answer');

      await answerInput.clear();
      await showAllSteps(page);
      await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
      await clickDownloadInstructions(page);
      await page.getByRole('link', { name: 'Du må fylle ut: Answer', exact: true }).click();
      await expect(answerInput).toBeFocused();

      await page.getByRole('link', { name: 'Follow-up', exact: true }).click();
      await expect(page.getByRole('heading', { level: 2, name: 'Follow-up' })).toBeFocused();

      await page.goBack();
      await expect(page.getByRole('heading', { level: 2, name: 'Answers' })).toBeFocused();
    });

    test('allows fresh group-focus requests and focuses same-page errors', async ({ page }) => {
      await openSummaryErrors(page);
      await page.getByRole('link', { name: 'Du må fylle ut: Choice', exact: true }).click();

      const choiceGroup = page.getByRole('radiogroup', { name: 'Choice' });
      await expect(choiceGroup).toBeFocused();
      await expect(page.getByRole('radio', { name: 'First choice' })).not.toBeChecked();
      await expect(page.getByRole('radio', { name: 'Second choice' })).not.toBeChecked();
      await expect(page).not.toHaveURL(/#/);

      await showAllSteps(page);
      await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
      await clickDownloadInstructions(page);
      await page.getByRole('link', { name: 'Du må fylle ut: Choice', exact: true }).click();
      await expect(choiceGroup).toBeFocused();

      await nextStep(page);
      await expect(errorSummaryHeading(page)).toBeFocused();
      await page.getByRole('link', { name: 'Du må fylle ut: Answer', exact: true }).click();
      await expect(page.getByRole('textbox', { name: 'Answer' })).toBeFocused();
    });

    test('consumes a direct field hash without replaying it after a conditional update', async ({ page }) => {
      await visitForm(page, '/fyllut/focushandlingerrorfocus/answers?sub=paper#input-answer');
      await expect(page.getByRole('textbox', { name: 'Answer' })).toBeFocused();
      await expect(page).not.toHaveURL(/#/);

      const showDetails = page.getByRole('checkbox', { name: /^Show details/ });
      await showDetails.click();
      await expect(page.getByRole('textbox', { name: /^Details/ })).toBeVisible();
      await expect(showDetails).toBeFocused();
    });

    test('does not revive an expired field request when a missing target later becomes visible', async ({ page }) => {
      await visitForm(page, '/fyllut/focushandlingerrorfocus/answers?sub=paper#input-details');
      await expect(page.getByRole('textbox', { name: /^Details/ })).toHaveCount(0);
      await expect(page).not.toHaveURL(/#/);

      const showDetails = page.getByRole('checkbox', { name: /^Show details/ });
      await showDetails.click();
      await expect(page.getByRole('textbox', { name: /^Details/ })).toBeVisible();
      await expect(showDetails).toBeFocused();
    });
  });
});
