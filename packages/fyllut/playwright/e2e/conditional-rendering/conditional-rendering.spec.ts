import type { Page } from '@playwright/test';
import { expect, test } from '../../fixtures/test';
import { editSummaryGroup, expectSummaryGroup, nextStep, showAllSteps, visitForm } from '../../helpers/form';

const startFromIntroPage = async (page: Page) => {
  await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
  await nextStep(page);
};

test.describe('Conditional rendering', () => {
  test.describe('Conditional panels', () => {
    test('renders first panel after intro and reveals only the chosen conditional panel', async ({ page }) => {
      await visitForm(page, '/fyllut/conditionalrenderingchristmas?sub=paper');
      await startFromIntroPage(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Introduksjon' })).toHaveCount(0);
      await expect(page.getByRole('heading', { level: 2, name: 'Julemeny' })).toBeVisible();

      await showAllSteps(page);
      await expect(page.getByRole('link', { name: 'Pinnekjøtt', exact: true })).toHaveCount(0);
      await expect(page.getByRole('link', { name: 'Lutefisk', exact: true })).toHaveCount(0);

      const dinnerGroup = page.getByRole('radiogroup', { name: 'Julemiddag' });
      await dinnerGroup.getByRole('radio', { name: 'Pinnekjøtt' }).check();
      await expect(page.getByRole('link', { name: 'Pinnekjøtt', exact: true })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Lutefisk', exact: true })).toHaveCount(0);

      await dinnerGroup.getByRole('radio', { name: 'Lutefisk' }).check();
      await expect(page.getByRole('link', { name: 'Lutefisk', exact: true })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Pinnekjøtt', exact: true })).toHaveCount(0);

      await nextStep(page);
      await expect(page).toHaveURL(/\/lutefisk/);
    });

    test('displays conditional panel answers on summary, supports editing and language switch, and updates when choice changes', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/conditionalrenderingchristmas?sub=paper');
      await startFromIntroPage(page);
      await showAllSteps(page);

      await page.getByRole('radiogroup', { name: 'Julemiddag' }).getByRole('radio', { name: 'Pinnekjøtt' }).check();
      await expect(page.getByRole('link', { name: 'Pinnekjøtt', exact: true })).toBeVisible();
      await nextStep(page);
      await expect(page).toHaveURL(/\/pinnekjott/);

      await page.getByRole('checkbox', { name: 'Rotmos' }).check();
      await nextStep(page);
      await page.getByRole('checkbox', { name: 'Sjokoladetrekk' }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      await expect(page.getByText('Rotmos')).toBeVisible();

      await editSummaryGroup(page, 'Pinnekjøtt');
      await expect(page).toHaveURL(/\/pinnekjott/);
      await expect(page.getByRole('checkbox', { name: 'Rotmos' })).toBeChecked();

      await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      await page.getByRole('combobox', { name: /^(Choose language|Velg språk|Vel språk)$/ }).selectOption('en');
      await expect(page.getByRole('heading', { level: 2, name: 'Summary' })).toBeVisible();
      await editSummaryGroup(page, 'Lamb ribs');
      await expect(page).toHaveURL(/\/pinnekjott/);
      await expect(page).toHaveURL(/lang=en/);
      await expect(page.getByRole('checkbox', { name: 'Root stew' })).toBeChecked();

      await page.getByRole('combobox', { name: /^(Choose language|Velg språk|Vel språk)$/ }).selectOption('nb');
      await expect(page.getByRole('heading', { level: 2, name: 'Pinnekjøtt' })).toBeVisible();
      await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();

      await editSummaryGroup(page, 'Julemeny');
      await expect(page).toHaveURL(/\/veiledning/);
      await expect(page.getByRole('link', { name: 'Pinnekjøtt', exact: true })).toBeVisible();
      await page.getByRole('radiogroup', { name: 'Julemiddag' }).getByRole('radio', { name: 'Lutefisk' }).check();
      await expect(page.getByRole('link', { name: 'Lutefisk', exact: true })).toBeVisible();

      await nextStep(page);
      await expect(page).toHaveURL(/\/lutefisk/);
      await page.getByRole('checkbox', { name: 'Erterstuing' }).check();
      await nextStep(page);
      await expect(page).toHaveURL(/\/marsipangris/);
      await nextStep(page);
      await expect(page).toHaveURL(/\/oppsummering/);

      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Lutefisk', exact: true })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Pinnekjøtt', exact: true })).toHaveCount(0);
      await expect(page.getByText('Erterstuing')).toBeVisible();
    });
  });

  test.describe('Custom components', () => {
    test('renders conditional fields when navigating from summary page of a saved draft', async ({ page }) => {
      const loadDraft = page.waitForResponse(
        (response) =>
          response.request().method() === 'GET' &&
          response.url().includes('/fyllut/api/send-inn/soknad/01234567-abcd-4ebd-90d4-34448ebaaaa2'),
      );
      await visitForm(
        page,
        '/fyllut/conditionalrenderingmellomlagring/oppsummering?sub=digital&innsendingsId=01234567-abcd-4ebd-90d4-34448ebaaaa2',
      );
      expect((await loadDraft).status()).toBe(200);

      await editSummaryGroup(page, 'Valgfrie opplysninger');
      await expect(page.getByRole('textbox', { name: 'Hva drakk du til frokost (valgfritt)' })).toHaveValue('Jus');
      await expect(page.getByRole('textbox', { name: 'Hva syntes du om frokosten?' })).toHaveValue('Helt ok');
    });

    test('clears values of conditional fields when hidden and skips validation for conditionally hidden custom components', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/conditionalrenderingmellomlagring?sub=paper');
      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Valgfrie opplysninger' })).toBeVisible();

      const drinkInput = page.getByRole('textbox', { name: 'Hva drakk du til frokost (valgfritt)' });
      const opinionInput = page.getByRole('textbox', { name: 'Hva syntes du om frokosten?' });
      await expect(drinkInput).toBeVisible();
      await expect(opinionInput).toHaveCount(0);

      await drinkInput.fill('Jus');
      await expect(opinionInput).toBeVisible();
      await opinionInput.fill('Helt ok');

      await drinkInput.clear();
      await expect(opinionInput).toHaveCount(0);
      await drinkInput.fill('Melk');
      await expect(opinionInput).toBeVisible();
      await expect(opinionInput).toHaveValue('');
      await drinkInput.clear();

      await page
        .getByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller d-nummer?' })
        .getByRole('radio', { name: 'Ja' })
        .check();
      await page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer' }).fill('03876399856');

      const toggleGroup = page.getByRole('radiogroup', { name: 'Vis skjulte komponenter (valgfritt)' });
      await toggleGroup.getByRole('radio', { name: 'Ja' }).check();
      await expect(page.getByRole('textbox', { name: 'Tall', exact: true })).toBeVisible();

      await nextStep(page);
      for (const message of [
        'Du må fylle ut: Velg en måned',
        'Du må fylle ut: Tall',
        'Du må fylle ut: Årstall',
        'Du må fylle ut: IBAN',
        'Du må fylle ut: Fødselsnummer eller d-nummer',
      ]) {
        await expect(page.getByRole('link', { name: message, exact: true })).toBeVisible();
      }

      await toggleGroup.getByRole('radio', { name: 'Nei' }).check();
      await expect(page.getByRole('textbox', { name: 'Velg en måned' })).toHaveCount(0);
      await expect(page.getByRole('link', { name: /^Du må fylle ut: / })).toHaveCount(0);

      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Gave' })).toBeVisible();
    });
  });

  test.describe('Hidden PDF-only components', () => {
    test('shows textDisplay=form components and keeps hidden textDisplay=pdf components absent', async ({ page }) => {
      await visitForm(page, '/fyllut/conditionalrenderinghidden?sub=paper');
      await startFromIntroPage(page);

      await page.getByRole('checkbox', { name: /Show components/ }).check();

      await expect(page.getByText('This text should only be visible in form')).toBeVisible();
      await expect(page.getByText('This alert should only be visible in form')).toBeVisible();
      await expect(page.getByText('This text should only be visible in PDF')).toHaveCount(0);
      await expect(page.getByText('This alert should only be visible in PDF')).toHaveCount(0);
    });
  });

  test.describe('Container inside datagrid', () => {
    test('evaluates simple and custom conditionals inside and outside container', async ({ page }) => {
      await visitForm(page, '/fyllut/conditionalrenderingdatagrid/informasjon?sub=paper');
      await expect(page.getByRole('heading', { level: 2, name: 'Informasjon' })).toBeVisible();

      const ageInput = page.getByRole('textbox', { name: 'Alder', exact: true });
      const insuranceInput = page.getByRole('textbox', { name: 'Oppgi forsikringsselskap når alder er 5 år' });
      const medicineGroup = page.getByRole('radiogroup', { name: 'Bruker dyret medisiner?' });
      const eyeExamGroup = page.getByRole('radiogroup', { name: 'Har det blitt gjennomført øyelysing?' });
      const tooOldAlert = page.getByText('Et dyr som er eldre enn 20 år kan ikke forsikres');

      await expect(insuranceInput).toHaveCount(0);
      await expect(medicineGroup).toHaveCount(0);
      await expect(eyeExamGroup).toHaveCount(0);
      await expect(tooOldAlert).toHaveCount(0);

      await ageInput.fill('0');
      await expect(eyeExamGroup).toBeVisible();
      await ageInput.fill('1');
      await expect(eyeExamGroup).toHaveCount(0);

      await ageInput.fill('4');
      await expect(insuranceInput).toHaveCount(0);
      await ageInput.fill('5');
      await expect(insuranceInput).toBeVisible();

      await ageInput.fill('9');
      await expect(medicineGroup).toHaveCount(0);
      await ageInput.fill('10');
      await expect(medicineGroup).toBeVisible();

      await ageInput.fill('19');
      await expect(tooOldAlert).toHaveCount(0);
      await ageInput.fill('20');
      await expect(tooOldAlert).toBeVisible();
    });

    test('only shows conditional text field in the datagrid row where radio was answered', async ({ page }) => {
      await visitForm(page, '/fyllut/conditionalrenderingdatagrid/informasjon?sub=paper');
      await expect(page.getByRole('heading', { level: 2, name: 'Informasjon' })).toBeVisible();

      await page.getByRole('button', { name: /Legg til/i }).click();
      await page.getByRole('button', { name: /Legg til/i }).click();
      await expect(page.getByRole('radio', { name: 'Ja' })).toHaveCount(3);
      await expect(page.getByRole('textbox', { name: 'Tilleggsinfo' })).toHaveCount(0);

      await page.getByRole('radio', { name: 'Ja' }).nth(2).check();
      await expect(page.getByRole('textbox', { name: 'Tilleggsinfo' })).toHaveCount(1);
    });
  });

  test.describe('Row in custom conditional', () => {
    test('evaluates row scope across panel, container, data grid, and form group and matches summary', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/conditionalrenderingrow?sub=paper');
      await showAllSteps(page);

      // Panel 1
      await page.getByRole('link', { name: 'Panel 1', exact: true }).click();
      await expect(page.getByRole('textbox', { name: 'Tekstfelt 1' })).toHaveCount(0);
      const hiddenWhenChecked = page.getByRole('textbox', { name: 'Tekstfelt skjult når avkrysset' });
      await hiddenWhenChecked.fill('abc');
      await page.getByRole('checkbox', { name: 'Vis tekstfelt 1' }).check();
      await expect(hiddenWhenChecked).toHaveCount(0);
      await page.getByRole('textbox', { name: 'Tekstfelt 1' }).fill('abc');

      // Panel 2 med beholder
      await page.getByRole('link', { name: 'Panel 2 med beholder', exact: true }).click();
      await expect(page.getByRole('textbox', { name: 'Tekstfelt 2 i beholder' })).toHaveCount(0);
      await expect(page.getByRole('textbox', { name: 'Tekstfelt 2-1 i beholder' })).toHaveCount(0);
      await page.getByRole('checkbox', { name: 'Vis tekstfelt 2', exact: true }).check();
      await page.getByRole('checkbox', { name: 'Vis tekstfelt 2-1 i beholder' }).check();
      await expect(page.getByRole('textbox', { name: 'Tekstfelt 2 i beholder' })).toHaveCount(0);
      await page.getByRole('textbox', { name: 'Tekstfelt 2-1 i beholder' }).fill('asdf');

      // Panel 3 med repeterende data
      await page.getByRole('link', { name: 'Panel 3 med repeterende data', exact: true }).click();
      await expect(page.getByRole('textbox', { name: 'Tekstfelt 3 i repeterende' })).toHaveCount(0);
      await expect(page.getByRole('textbox', { name: 'Tekstfelt 3-1 i repeterende' })).toHaveCount(0);
      await page.getByRole('checkbox', { name: 'Vis tekstfelt 3', exact: true }).check();
      await page.getByRole('checkbox', { name: 'Vis tekstfelt 3-1 i repeterende' }).check();
      await expect(page.getByRole('textbox', { name: 'Tekstfelt 3 i repeterende' })).toHaveCount(0);
      await page.getByRole('textbox', { name: 'Tekstfelt 3-1 i repeterende' }).fill('abc');

      // Panel 4 med skjemagruppe
      await page.getByRole('link', { name: 'Panel 4 med skjemagruppe', exact: true }).click();
      await expect(page.getByRole('textbox', { name: 'Tekstfelt 4 i skjemagruppe' })).toHaveCount(0);
      await expect(page.getByRole('textbox', { name: 'Tekstfelt 4-1 i skjemagruppe' })).toHaveCount(0);
      await page.getByRole('checkbox', { name: 'Vis tekstfelt 4', exact: true }).check();
      await page.getByRole('checkbox', { name: 'Vis tekstfelt 4-1 i skjemagruppe' }).check();
      await page.getByRole('textbox', { name: 'Tekstfelt 4 i skjemagruppe' }).fill('abc');
      await page.getByRole('textbox', { name: 'Tekstfelt 4-1 i skjemagruppe' }).fill('cba');

      await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
      await expectSummaryGroup(page, 'Panel 1', [
        { label: 'Vis tekstfelt 1', value: 'Ja' },
        { label: 'Tekstfelt 1', value: 'abc' },
      ]);
      await expect(page.getByText('Tekstfelt skjult når avkrysset')).toHaveCount(0);

      await expectSummaryGroup(page, 'Panel 2 med beholder', [
        { label: 'Vis tekstfelt 2', value: 'Ja' },
        { label: 'Vis tekstfelt 2-1 i beholder', value: 'Ja' },
        { label: 'Tekstfelt 2-1 i beholder', value: 'asdf' },
      ]);

      await expectSummaryGroup(page, 'Panel 3 med repeterende data', [
        { label: 'Vis tekstfelt 3', value: 'Ja' },
        { label: 'Repeterende', value: 'Vis tekstfelt 3-1 i repeterende' },
        { label: 'Vis tekstfelt 3-1 i repeterende', value: 'Ja' },
        { label: 'Tekstfelt 3-1 i repeterende', value: 'abc' },
      ]);

      await expectSummaryGroup(page, 'Panel 4 med skjemagruppe', [
        { label: 'Vis tekstfelt 4', value: 'Ja' },
        { label: 'Skjemagruppe', value: 'Tekstfelt 4 i skjemagruppe' },
        { label: 'Tekstfelt 4 i skjemagruppe', value: 'abc' },
        { label: 'Vis tekstfelt 4-1 i skjemagruppe', value: 'Ja' },
        { label: 'Tekstfelt 4-1 i skjemagruppe', value: 'cba' },
      ]);
    });
  });

  test.describe('Simple conditional', () => {
    test('shows fields dependent on untouched unchecked checkbox and evaluates simple conditionals across panel, container, data grid, and form group', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/conditionalrenderingsimple?sub=paper');
      await showAllSteps(page);

      // Panel 1: untouched false condition + toggle
      await page.getByRole('link', { name: 'Panel 1', exact: true }).click();
      const shownWhenUnchecked = page.getByRole('textbox', { name: 'Tekstfelt vist når ikke avkrysset' });
      const alertNotChecked = page.getByText('Boksen er ikke avkrysset');
      await expect(shownWhenUnchecked).toBeVisible();
      await expect(alertNotChecked).toBeVisible();

      const checkbox1 = page.getByRole('checkbox', { name: 'Vis tekstfelt 1' });
      await checkbox1.check();
      await expect(shownWhenUnchecked).toHaveCount(0);
      await expect(alertNotChecked).toHaveCount(0);
      await checkbox1.uncheck();
      await expect(shownWhenUnchecked).toBeVisible();
      await expect(alertNotChecked).toBeVisible();

      await expect(page.getByRole('textbox', { name: 'Tekstfelt 1' })).toHaveCount(0);
      const hiddenWhenChecked = page.getByRole('textbox', { name: 'Tekstfelt skjult når avkrysset' });
      await hiddenWhenChecked.fill('abc');
      await checkbox1.check();
      await expect(hiddenWhenChecked).toHaveCount(0);
      await page.getByRole('textbox', { name: 'Tekstfelt 1' }).fill('abc');

      // Panel 2 med beholder
      await page.getByRole('link', { name: 'Panel 2 med beholder', exact: true }).click();
      await expect(page.getByRole('textbox', { name: 'Tekstfelt 2 i beholder' })).toHaveCount(0);
      await expect(page.getByRole('textbox', { name: 'Tekstfelt 2-1 i beholder', exact: true })).toHaveCount(0);
      await page.getByRole('checkbox', { name: 'Vis tekstfelt 2', exact: true }).check();
      await page.getByRole('checkbox', { name: 'Vis tekstfelt 2-1 i beholder' }).check();
      await page.getByRole('textbox', { name: 'Tekstfelt 2 i beholder' }).fill('abc1');
      await page.getByRole('textbox', { name: 'Tekstfelt 2-1 i beholder', exact: true }).fill('abc2');
      await page.getByRole('textbox', { name: 'Tekstfelt 2-1 i beholder, med nivå' }).fill('abc3');

      // Panel 3 med repeterende data
      await page.getByRole('link', { name: 'Panel 3 med repeterende data', exact: true }).click();
      await expect(page.getByRole('textbox', { name: 'Tekstfelt 3 i repeterende' })).toHaveCount(0);
      await expect(page.getByRole('textbox', { name: 'Tekstfelt 3-1 i repeterende', exact: true })).toHaveCount(0);
      await page.getByRole('checkbox', { name: 'Vis tekstfelt 3', exact: true }).check();
      await page.getByRole('checkbox', { name: 'Vis tekstfelt 3-1 i repeterende' }).check();
      await page.getByRole('textbox', { name: 'Tekstfelt 3 i repeterende' }).fill('abc1');
      await page.getByRole('textbox', { name: 'Tekstfelt 3-1 i repeterende', exact: true }).fill('abc2');
      await page.getByRole('textbox', { name: 'Tekstfelt 3-1 i repeterende, med nivå' }).fill('abc3');

      // Panel 4 med skjemagruppe
      await page.getByRole('link', { name: 'Panel 4 med skjemagruppe', exact: true }).click();
      await expect(page.getByRole('textbox', { name: 'Tekstfelt 4 i skjemagruppe' })).toHaveCount(0);
      await expect(page.getByRole('textbox', { name: 'Tekstfelt 4-1 i skjemagruppe' })).toHaveCount(0);
      await page.getByRole('checkbox', { name: 'Vis tekstfelt 4', exact: true }).check();
      await page.getByRole('checkbox', { name: 'Vis tekstfelt 4-1 i skjemagruppe' }).check();
      await page.getByRole('textbox', { name: 'Tekstfelt 4 i skjemagruppe' }).fill('abc1');
      await page.getByRole('textbox', { name: 'Tekstfelt 4-1 i skjemagruppe' }).fill('abc2');

      await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
      await expectSummaryGroup(page, 'Panel 1', [
        { label: 'Vis tekstfelt 1', value: 'Ja' },
        { label: 'Tekstfelt 1', value: 'abc' },
      ]);
      await expect(page.getByText('Tekstfelt skjult når avkrysset')).toHaveCount(0);

      await expectSummaryGroup(page, 'Panel 2 med beholder', [
        { label: 'Vis tekstfelt 2', value: 'Ja' },
        { label: 'Tekstfelt 2 i beholder', value: 'abc1' },
        { label: 'Vis tekstfelt 2-1 i beholder', value: 'Ja' },
        { label: 'Tekstfelt 2-1 i beholder', value: 'abc2' },
        { label: 'Tekstfelt 2-1 i beholder, med nivå', value: 'abc3' },
      ]);

      await expectSummaryGroup(page, 'Panel 3 med repeterende data', [
        { label: 'Vis tekstfelt 3', value: 'Ja' },
        { label: 'Repeterende data', value: 'Tekstfelt 3 i repeterende' },
        { label: 'Tekstfelt 3 i repeterende', value: 'abc1' },
        { label: 'Vis tekstfelt 3-1 i repeterende', value: 'Ja' },
        { label: 'Tekstfelt 3-1 i repeterende', value: 'abc2' },
        { label: 'Tekstfelt 3-1 i repeterende, med nivå', value: 'abc3' },
      ]);

      await expectSummaryGroup(page, 'Panel 4 med skjemagruppe', [
        { label: 'Vis tekstfelt 4', value: 'Ja' },
        { label: 'Skjemagruppe', value: 'Tekstfelt 4 i skjemagruppe' },
        { label: 'Tekstfelt 4 i skjemagruppe', value: 'abc1' },
        { label: 'Vis tekstfelt 4-1 i skjemagruppe', value: 'Ja' },
        { label: 'Tekstfelt 4-1 i skjemagruppe', value: 'abc2' },
      ]);
    });
  });
});
