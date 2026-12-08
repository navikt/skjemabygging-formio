import { expect, test } from '@test';
import { editSummaryGroup, expectSummaryGroup, nextStep, visitForm } from '../../helpers/form';

const CONTAINER_DRAFT_ID = 'b2c3d4e5-2f3a-4b6c-9d0e-1f2a3b4c5d6e';

test.describe('DataGrid', () => {
  test.describe('display', () => {
    test('renders legend, description, row title without numbering, and default or custom buttons', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/datagrid/visning?sub=paper');

      const repeating = page.getByRole('group', { name: 'Repeterende data Beskrivelse av tabellen', exact: true });
      await expect(repeating).toBeVisible();
      await expect(repeating.getByText('Beskrivelse av tabellen', { exact: true })).toBeVisible();
      await expect(repeating.getByRole('heading', { level: 3, name: 'Rad', exact: true })).toHaveCount(1);
      await expect(repeating.getByText('Rad 1')).toHaveCount(0);
      await expect(repeating.getByRole('button', { name: 'Fjern rad' })).toHaveCount(0);

      await repeating.getByRole('button', { name: 'Legg til rad', exact: true }).click();
      await expect(repeating.getByRole('heading', { level: 3, name: 'Rad', exact: true })).toHaveCount(2);
      await expect(repeating.getByRole('button', { name: 'Fjern rad', exact: true })).toHaveCount(2);

      const defaultButtons = page.getByRole('group', { name: 'Standard knapper', exact: true });
      await expect(defaultButtons.getByRole('button', { name: 'Legg til', exact: true })).toBeVisible();
    });

    test('keeps focus while typing in the first row after removing the second row', async ({ page }) => {
      await visitForm(page, '/fyllut/datagrid/visning?sub=paper');

      const repeating = page.getByRole('group', { name: 'Repeterende data Beskrivelse av tabellen', exact: true });
      await repeating.getByRole('button', { name: 'Legg til rad', exact: true }).click();
      await repeating.getByRole('button', { name: 'Fjern rad', exact: true }).nth(1).click();

      const firstInput = repeating.getByRole('textbox', { name: 'Navn', exact: true }).first();
      await firstInput.click();
      await firstInput.pressSequentially('Ola');

      await expect(firstInput).toBeFocused();
      await expect(firstInput).toHaveValue('Ola');
      await expect(repeating.getByRole('button', { name: 'Fjern rad' })).toHaveCount(0);
    });
  });

  test.describe('max rows', () => {
    test('hides add button at max rows, moves focus to last row, and restores add button after remove', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/datagrid/visning?sub=paper');

      const periods = page.getByRole('group', { name: 'Perioder', exact: true });
      const addButton = periods.getByRole('button', { name: 'Legg til periode', exact: true });

      await addButton.click();
      await addButton.click();

      await expect(addButton).toHaveCount(0);
      await expect(periods.getByRole('textbox', { name: 'Periode', exact: true }).nth(2)).toBeFocused();

      await periods.getByRole('button', { name: 'Fjern periode', exact: true }).first().click();
      await expect(addButton).toBeVisible();
    });
  });

  test.describe('translation', () => {
    test('translates label, description, row title, add button, and child labels', async ({ page }) => {
      await visitForm(page, '/fyllut/datagrid/visning?sub=paper&lang=en');

      const repeating = page.getByRole('group', {
        name: 'Repeterende data (en) Beskrivelse av tabellen (en)',
        exact: true,
      });
      await expect(repeating).toBeVisible();
      await expect(repeating.getByText('Beskrivelse av tabellen (en)', { exact: true })).toBeVisible();
      await expect(repeating.getByRole('heading', { level: 3, name: 'Rad (en)', exact: true })).toBeVisible();
      await expect(repeating.getByRole('button', { name: 'Legg til rad (en)', exact: true })).toBeVisible();
      await expect(repeating.getByRole('textbox', { name: 'Navn (en)', exact: true })).toBeVisible();
    });
  });

  test.describe('row state and React components', () => {
    test('preserves edited React field values when adding and removing a row after returning from summary', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/datagridreact/datagridMedReact?sub=paper');

      const checkboxField = page.getByRole('checkbox', { name: 'Avkryssingsboks inni datagrid' });
      const dateField = page.getByRole('textbox', { name: 'Dato inni datagrid' });
      const selectField = page.getByRole('combobox', { name: 'Nedtrekksmeny inni datagrid' });
      const radioGroup = page.getByRole('radiogroup', { name: 'Radiopanel inni datagrid' });
      const textAreaField = page.getByRole('textbox', { name: 'Tekstområde inni datagrid' });
      const textField = page.getByRole('textbox', { name: 'Tekstfelt inni datagrid' });
      const ibanField = page.getByRole('textbox', { name: 'IBAN' });

      await checkboxField.check();
      await dateField.fill('01.01.2021');
      await selectField.click();
      await page.getByRole('option', { name: 'Buss', exact: true }).click();
      await radioGroup.getByRole('radio', { name: 'Ja' }).check();
      await textAreaField.fill('Dette er en tekst i tekstområde');
      await textField.fill('Dette er en tekst i tekstfelt');
      await ibanField.fill('NO9386011117947');

      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();

      await editSummaryGroup(page, 'Datagrid med react');

      await expect(checkboxField).toBeChecked();
      await expect(dateField).toHaveValue('01.01.2021');
      await selectField.click();
      await expect(page.getByRole('listbox').getByRole('option', { name: 'Buss', exact: true })).toHaveAttribute(
        'aria-selected',
        'true',
      );
      await selectField.press('Escape');
      await expect(radioGroup.getByRole('radio', { name: 'Ja' })).toBeChecked();
      await expect(textAreaField).toHaveValue('Dette er en tekst i tekstområde');
      await expect(textField).toHaveValue('Dette er en tekst i tekstfelt');
      await expect(ibanField).toHaveValue('NO93 8601 1117 947');

      await checkboxField.uncheck();
      await dateField.fill('02.02.2022');
      await selectField.click();
      await page.getByRole('option', { name: 'Bil', exact: true }).click();
      await radioGroup.getByRole('radio', { name: 'Nei' }).check();
      await textAreaField.fill('Dette er en tekst i tekstområde som er endret');
      await textField.fill('Dette er en tekst i tekstfelt som er endret');
      await ibanField.fill('DE89370400440532013000');

      await page.getByRole('button', { name: 'Legg til' }).click();
      await page.getByRole('button', { name: 'Fjern' }).nth(1).click();

      await expect(checkboxField).not.toBeChecked();
      await expect(dateField).toHaveValue('02.02.2022');
      await selectField.click();
      await expect(page.getByRole('listbox').getByRole('option', { name: 'Bil', exact: true })).toHaveAttribute(
        'aria-selected',
        'true',
      );
      await selectField.press('Escape');
      await expect(radioGroup.getByRole('radio', { name: 'Nei' })).toBeChecked();
      await expect(textAreaField).toHaveValue('Dette er en tekst i tekstområde som er endret');
      await expect(textField).toHaveValue('Dette er en tekst i tekstfelt som er endret');
      await expect(ibanField).toHaveValue('DE89 3704 0044 0532 0130 00');
    });
  });

  test.describe('optional fields and summary', () => {
    test('does not show validation errors for optional fields and omits empty rows from summary', async ({ page }) => {
      await visitForm(page, '/fyllut/datagridoptional/datagridMedValgfrieFelter?sub=paper');

      await page.getByRole('button', { name: 'Legg til', exact: true }).click();
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      await expectSummaryGroup(page, 'Datagrid med valgfrie felter', []);
    });
  });

  test.describe('nested inside conditional container', () => {
    test('displays datagrid values from a conditional container on summary', async ({ page }) => {
      await visitForm(page, '/fyllut/datagridcontainer/page3?sub=paper');

      await page
        .getByRole('radiogroup', { name: 'Vis beholder med repeterende data' })
        .getByRole('radio', { name: 'Ja' })
        .check();
      await page.getByRole('textbox', { name: 'Tekstfelt i datagrid' }).fill('Tekstfelt-verdi');
      await page.getByRole('textbox', { name: 'Dato i datagrid' }).fill('31.12.2025');

      await nextStep(page);

      const summaryPanel = page
        .getByTestId('form-summary-panel')
        .filter({ has: page.getByRole('heading', { level: 3, name: 'Betinget beholder med repeterende data' }) });
      await expect(summaryPanel).toContainText('Vis beholder med repeterende data');
      await expect(summaryPanel).toContainText('Ja');
      await expect(summaryPanel).toContainText('Tekstfelt-verdi');
      await expect(summaryPanel).toContainText('31.12.2025');
    });

    test('hydrates multiple datagrid rows inside a conditional container from a saved digital draft', async ({
      page,
    }) => {
      await visitForm(page, `/fyllut/datagridcontainer/oppsummering?sub=digital&innsendingsId=${CONTAINER_DRAFT_ID}`);

      const summaryPanel = page
        .getByTestId('form-summary-panel')
        .filter({ has: page.getByRole('heading', { level: 3, name: 'Betinget beholder med repeterende data' }) });
      await expect(summaryPanel).toContainText('Tekstfelt-verdi');
      await expect(summaryPanel).toContainText('31.12.2025');
      await expect(summaryPanel).toContainText('Tekstfelt-verdi2');
      await expect(summaryPanel).toContainText('31.12.2026');

      await editSummaryGroup(page, 'Betinget beholder med repeterende data');

      await expect(
        page.getByRole('radiogroup', { name: 'Vis beholder med repeterende data' }).getByRole('radio', { name: 'Ja' }),
      ).toBeChecked();
      await expect(page.getByRole('textbox', { name: 'Tekstfelt i datagrid' }).nth(0)).toHaveValue('Tekstfelt-verdi');
      await expect(page.getByRole('textbox', { name: 'Dato i datagrid' }).nth(0)).toHaveValue('31.12.2025');
      await expect(page.getByRole('textbox', { name: 'Tekstfelt i datagrid' }).nth(1)).toHaveValue('Tekstfelt-verdi2');
      await expect(page.getByRole('textbox', { name: 'Dato i datagrid' }).nth(1)).toHaveValue('31.12.2026');
    });
  });

  test.describe('conditional logic and validation', () => {
    test('keeps typed digits in a conditional currency field inside a datagrid', async ({ page }) => {
      await visitForm(page, '/fyllut/datagridlogic/reisemateOgUtgifter?sub=paper');

      await page.getByRole('checkbox', { name: 'Buss / trikk / t-bane' }).check();
      const amount = page.getByRole('textbox', { name: 'Beløp for buss / trikk / t-bane' });
      await amount.click();
      await amount.pressSequentially('25000');

      await expect(amount).toHaveValue('25000');
    });

    test('validates required fields inside a datagrid with and without a fieldset and focuses fields from errors', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/datagridfieldsets/diverse?sub=paper');

      await page.getByRole('textbox', { name: 'Kort beskrivelse' }).fill('Frokost');
      await page.getByRole('checkbox', { name: 'Brød' }).check();
      await nextStep(page);

      // Step "Din situasjon": lone fieldset inside datagrid
      await nextStep(page);
      const errorHeading = page.getByRole('heading', {
        level: 2,
        name: 'For å gå videre må du rette opp følgende:',
        exact: true,
      });
      await expect(errorHeading).toBeVisible();

      const firstNameLink = page.getByRole('link', { name: 'Du må fylle ut: Fornavn', exact: true });
      const lastNameLink = page.getByRole('link', { name: 'Du må fylle ut: Etternavn', exact: true });
      await expect(firstNameLink).toBeVisible();
      await expect(lastNameLink).toBeVisible();

      await firstNameLink.click();
      const firstName = page.getByRole('textbox', { name: 'Fornavn', exact: true });
      await expect(firstName).toBeFocused();
      await firstName.fill('Ola');

      await lastNameLink.click();
      const lastName = page.getByRole('textbox', { name: 'Etternavn', exact: true });
      await expect(lastName).toBeFocused();
      await lastName.fill('Nordmann');

      await nextStep(page);

      // Step "Kjæledyr": datagrid without fieldset
      await nextStep(page);
      await expect(errorHeading).toBeVisible();

      const petNameLink = page.getByRole('link', { name: 'Du må fylle ut: Navn', exact: true });
      const petAgeLink = page.getByRole('link', { name: 'Du må fylle ut: Alder', exact: true });
      await expect(petNameLink).toBeVisible();
      await expect(petAgeLink).toBeVisible();

      await petNameLink.click();
      const petName = page.getByRole('textbox', { name: 'Navn', exact: true });
      await expect(petName).toBeFocused();
      await petName.fill('Fido');

      await petAgeLink.click();
      const petAge = page.getByRole('textbox', { name: 'Alder', exact: true });
      await expect(petAge).toBeFocused();
      await petAge.fill('3');

      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
    });

    test('keeps focus on selectbox checkboxes when toggling conditional components inside a datagrid', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/datagridfieldsets/diverse?sub=paper');

      const milk = page.getByRole('checkbox', { name: 'Melk', exact: true });
      const avocado = page.getByRole('checkbox', { name: 'Avokado', exact: true });

      await milk.check();
      await expect(milk).toBeFocused();
      await expect(page.getByRole('radiogroup', { name: 'Kjøpte du varene rett fra bonden?' })).toBeVisible();
      await expect(page.getByText('Husk å legge med kvittering på utgiftene til melk')).toBeVisible();

      await avocado.check();
      await expect(avocado).toBeFocused();
      await expect(page.getByRole('textbox', { name: 'Hva var prisen per avokado?' })).toBeVisible();

      await milk.uncheck();
      await expect(milk).toBeFocused();
      await expect(page.getByRole('radiogroup', { name: 'Kjøpte du varene rett fra bonden?' })).toHaveCount(0);
      await expect(page.getByText('Husk å legge med kvittering på utgiftene til melk')).toHaveCount(0);
    });
  });
});
