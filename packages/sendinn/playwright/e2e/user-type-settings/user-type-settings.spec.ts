import { expect, type Page, skipUnlessBuilt, test } from '@test';
import { expectPdf } from '../../helpers/download';
import { chooseUnit, nextStep, unitOptions } from '../../helpers/form';
import { expectedDescriptionCoverPage, expectedUnitCoverPage } from './expected';

const settings = (hideUserTypes: boolean, navUnitRequired?: boolean) =>
  `hide-${hideUserTypes}-unit-${navUnitRequired ?? 'absent'}`;

const downloadCoverPage = async (page: Page, instructions: string, downloadButton: string) => {
  await page.getByRole('button', { name: instructions, exact: true }).click();
  const response = page.waitForResponse('**/sendinn/api/cover-page');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: downloadButton, exact: true }).click();
  const result = await response;
  expect(result.status()).toBe(200);
  await expectPdf(await download, 'usertypesettings');
  return result.request().postDataJSON().submission.data;
};

test.describe('User type settings', () => {
  test.beforeEach(skipUnlessBuilt);

  for (const navUnitRequired of [false, undefined]) {
    test(`offers both user types when hideUserTypes=false and enhetMaVelgesVedPapirInnsending=${navUnitRequired ?? 'absent'}`, async ({
      page,
      mockEndpoint,
    }) => {
      await mockEndpoint('formsApi.form', settings(false, navUnitRequired));
      await page.goto('/sendinn/usertypesettings?lang=en&filter=N1');
      await expect(page.getByRole('radio')).toHaveCount(2);
      await expect(
        page.getByRole('radio', { name: 'Person with a national identity number', exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole('radio', { name: 'Person without a national identity number', exact: true }),
      ).toBeVisible();
      await expect(page.getByRole('combobox')).toHaveCount(0);
    });
  }

  for (const hideUserTypes of [true, false]) {
    test(`collects only a Nav unit when enhetMaVelgesVedPapirInnsending=true and hideUserTypes=${hideUserTypes}`, async ({
      page,
      mockEndpoint,
      expectMockRequest,
    }) => {
      await mockEndpoint('formsApi.form', settings(hideUserTypes, true));
      await page.goto('/sendinn/usertypesettings?lang=en&filter=N1');
      await expect(page.getByRole('radio')).toHaveCount(0);
      await expect(page.getByRole('textbox')).toHaveCount(0);
      await page.getByRole('combobox').click();
      await expect(unitOptions(page)).toHaveText(['Nav Alpha', 'Nav Beta']);
      await page.getByRole('combobox').press('Escape');
      await nextStep(page);
      const errors = page.getByTestId('error-summary');
      await expect(errors.getByRole('heading')).toBeFocused();
      await errors.getByRole('link').focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('combobox')).toBeFocused();
      await chooseUnit(page.getByRole('combobox'), 'Nav Alpha');
      await nextStep(page);
      await expect(page.getByRole('checkbox')).not.toBeChecked();
      await page.getByRole('checkbox').check();
      await nextStep(page);
      await expect(page.getByTestId('form-summary-panel').first()).toContainText('Nav Alpha');
      await expect(page.getByTestId('form-summary-panel').first()).not.toContainText('0101');
      const data = await downloadCoverPage(page, 'Instructions for submission', 'Download cover page');
      expect(data).not.toHaveProperty('userType');
      expect(data.navUnit).toBe('0101');
      await expectMockRequest('proxy.foersteside', expectedUnitCoverPage, { strict: true });
    });
  }

  for (const navUnitRequired of [false, undefined]) {
    test(`collects no user type or Nav unit when hideUserTypes=true and enhetMaVelgesVedPapirInnsending=${navUnitRequired ?? 'absent'}`, async ({
      page,
      mockEndpoint,
      expectMockRequest,
    }) => {
      await mockEndpoint('formsApi.form', settings(true, navUnitRequired));
      await page.goto('/sendinn/usertypesettings?lang=nb&filter=N6');
      await expect(page.getByRole('radio')).toHaveCount(0);
      await expect(page.getByRole('combobox')).toHaveCount(0);
      await expect(page.getByRole('textbox')).toHaveCount(0);
      await expect(page.getByRole('checkbox')).not.toBeChecked();
      await page.getByRole('checkbox').check();
      await page.getByRole('textbox').fill('Additional evidence');
      await nextStep(page);
      const data = await downloadCoverPage(page, 'Instruksjoner for innsending', 'Last ned førsteside');
      expect(data).not.toHaveProperty('userType');
      await expectMockRequest('proxy.foersteside', expectedDescriptionCoverPage, { strict: true });
    });
  }
});
