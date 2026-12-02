import { expect, skipUnlessBuilt, test } from '../fixtures/test';
import { expectPdf } from '../helpers/download';
import { nextStep } from '../helpers/form';

test.describe('User type settings', () => {
  test.beforeEach(skipUnlessBuilt);

  for (const hideUserTypes of [true, false]) {
    for (const navUnitRequired of [true, false, undefined]) {
      test(`applies hideUserTypes=${hideUserTypes} and enhetMaVelgesVedPapirInnsending=${navUnitRequired ?? 'absent'}`, async ({
        readyPage: page,
        useRouteVariant,
      }) => {
        await useRouteVariant(`get-form:sendinn-user-type-settings-${hideUserTypes}-${navUnitRequired ?? 'absent'}`);

        if (!navUnitRequired && !hideUserTypes) {
          await page.goto('/sendinn/sendinnjourney?lang=en&filter=N1');
          await expect(page.getByRole('radio')).toHaveCount(2);
          await expect(
            page.getByRole('radio', { name: 'Person with a national identity number', exact: true }),
          ).toBeVisible();
          await expect(
            page.getByRole('radio', { name: 'Person without a national identity number', exact: true }),
          ).toBeVisible();
          await expect(page.getByRole('combobox')).toHaveCount(0);
          return;
        }

        await useRouteVariant(
          navUnitRequired ? 'foersteside:success-tc08e-sendinn' : 'foersteside:success-tc08f-sendinn-description',
        );
        await page.goto(
          `/sendinn/sendinnjourney?lang=${navUnitRequired ? 'en' : 'nb'}&filter=${navUnitRequired ? 'N1' : 'N6'}`,
        );
        await expect(page.getByRole('radio')).toHaveCount(0);

        if (navUnitRequired) {
          await expect(page.getByRole('textbox')).toHaveCount(0);
          await expect(page.getByRole('combobox').getByRole('option')).toHaveText([
            'Select unit',
            'Nav Alpha',
            'Nav Beta',
          ]);
          await nextStep(page);
          const errors = page.getByTestId('error-summary');
          await expect(errors.getByRole('heading')).toBeFocused();
          await errors.getByRole('link').focus();
          await page.keyboard.press('Enter');
          await expect(page.getByRole('combobox')).toBeFocused();
          await page.getByRole('combobox').selectOption('0101');
          await nextStep(page);
        } else {
          await expect(page.getByRole('combobox')).toHaveCount(0);
          await expect(page.getByRole('textbox')).toHaveCount(0);
        }

        await expect(page.getByRole('checkbox')).not.toBeChecked();
        await page.getByRole('checkbox').check();
        if (!navUnitRequired) await page.getByRole('textbox').fill('Additional evidence');
        await nextStep(page);
        if (navUnitRequired) {
          await expect(page.getByTestId('form-summary-panel').first()).toContainText('Nav Alpha');
          await expect(page.getByTestId('form-summary-panel').first()).not.toContainText('0101');
        }
        await page
          .getByRole('button', {
            name: navUnitRequired ? 'Submission instructions' : 'Instruksjoner for innsending',
            exact: true,
          })
          .click();
        const response = page.waitForResponse('**/sendinn/api/cover-page');
        const download = page.waitForEvent('download');
        await page
          .getByRole('button', { name: navUnitRequired ? 'Download cover page' : 'Last ned førsteside', exact: true })
          .click();
        const result = await response;
        expect(result.status()).toBe(200);
        const data = result.request().postDataJSON().submission.data;
        expect(data).not.toHaveProperty('userType');
        if (navUnitRequired) expect(data.navUnit).toBe('0101');
        await expectPdf(await download);
      });
    }
  }
});
