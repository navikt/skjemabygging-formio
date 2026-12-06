import { expect, test } from '../../fixtures/test';
import { expectSummaryGroup, nextStep, showAllSteps, visitForm } from '../../helpers/form';

test.describe('Identity', () => {
  test.describe('Default label', () => {
    test('switches between identity number and birthdate, clearing the identity number when changed to Nei', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/identity/standard?sub=paper');

      const group = page.getByRole('radiogroup', {
        name: 'Har du norsk fødselsnummer eller d-nummer?',
        exact: true,
      });
      await expect(group).toBeVisible();
      await expect(group.getByRole('radio', { name: 'Ja', exact: true })).toBeVisible();
      await expect(group.getByRole('radio', { name: 'Nei', exact: true })).toBeVisible();

      await group.getByRole('radio', { name: 'Ja', exact: true }).check();
      const identityNumber = page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer', exact: true });
      await expect(identityNumber).toBeVisible();
      await identityNumber.fill('20905995783');

      await group.getByRole('radio', { name: 'Nei', exact: true }).check();
      const birthdate = page.getByRole('textbox', { name: 'Fødselsdato (dd.mm.åååå)', exact: true });
      await expect(birthdate).toBeVisible();
      await birthdate.fill('01.01.1990');
      await birthdate.blur();

      await showAllSteps(page);
      await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
      const summaryGroup = page
        .getByTestId('form-summary-panel')
        .filter({ has: page.getByRole('heading', { level: 3, name: 'Standard', exact: true }) });
      await expect(summaryGroup.getByRole('term')).toHaveCount(1);
      await expectSummaryGroup(page, 'Standard', [{ label: 'Fødselsdato', value: '01.01.1990' }]);
    });
  });

  test.describe('Custom label', () => {
    test('renders custom question label and uses it in required error text', async ({ page }) => {
      await visitForm(page, '/fyllut/identity/tilpassetledetekst?sub=paper');

      const group = page.getByRole('radiogroup', {
        name: 'Har du et gyldig identitetsdokument?',
        exact: true,
      });
      await expect(group).toBeVisible();
      await expect(group.getByRole('radio', { name: 'Ja', exact: true })).toBeVisible();
      await expect(group.getByRole('radio', { name: 'Nei', exact: true })).toBeVisible();

      await nextStep(page);
      await expect(
        page.getByRole('link', { name: 'Du må fylle ut: Har du et gyldig identitetsdokument?', exact: true }),
      ).toBeVisible();
    });
  });

  test.describe('Translation', () => {
    test('translates custom radio question label', async ({ page }) => {
      await visitForm(page, '/fyllut/identity/tilpassetledetekst?sub=paper&lang=en');
      await expect(
        page.getByRole('radiogroup', { name: 'Har du et gyldig identitetsdokument? (en)', exact: true }),
      ).toBeVisible();
    });
  });
});
