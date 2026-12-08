import { expect, test, type Page } from '@test';
import {
  editSummaryGroup,
  expectSummaryGroup,
  nextStep,
  previousStep,
  saveAndContinue,
  showAllSteps,
  visitForm,
} from '../../helpers/form';

const now = new Date('2025-06-15T12:00:00');
const thisYear = now.getFullYear();

const advanceStep = async (page: Page, submissionMethod: 'paper' | 'digital') => {
  if (submissionMethod === 'paper') {
    await nextStep(page);
  } else {
    await saveAndContinue(page);
  }
};

const fillBasicFormAndVerifyRoundtrip = async (page: Page, submissionMethod: 'paper' | 'digital') => {
  await advanceStep(page, submissionMethod);
  await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();

  await page.getByRole('combobox', { name: 'Tittel' }).click();
  await page.getByRole('option', { name: 'Fru', exact: true }).click();

  if (submissionMethod === 'paper') {
    await page.getByRole('textbox', { name: 'Fornavn' }).fill('Kari');
    await page.getByRole('textbox', { name: 'Etternavn' }).fill('Norman');
    await page
      .getByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller D-nummer?' })
      .getByRole('radio', { name: 'Nei' })
      .check();
    await page.getByRole('textbox', { name: /Fødselsdato.*dd\.mm\.åååå/ }).fill('10.05.1995');
    await page.getByRole('radiogroup', { name: 'Bor du i Norge?' }).getByRole('radio', { name: 'Ja' }).check();
    await page
      .getByRole('radiogroup', { name: 'Er kontaktadressen en vegadresse eller postboksadresse?' })
      .getByRole('radio', { name: 'Vegadresse' })
      .check();
    await page.getByRole('textbox', { name: 'Vegadresse' }).fill('Kirkegata 1');
    await page.getByRole('textbox', { name: 'Postnummer' }).fill('1234');
    await page.getByRole('textbox', { name: 'Poststed' }).fill('Nesvik');
    await page.getByRole('textbox', { name: 'Gyldig fra (dd.mm.åååå)' }).fill(`01.01.${thisYear}`);
  } else {
    const firstNameInput = page.getByRole('textbox', { name: 'Fornavn' });
    const surnameInput = page.getByRole('textbox', { name: 'Etternavn' });
    await expect(firstNameInput).toHaveValue('Ola');
    await expect(surnameInput).toHaveValue('Nordmann');
    await expect(firstNameInput).toHaveAttribute('readonly', '');
    await expect(surnameInput).toHaveAttribute('readonly', '');
    const fnrValue = await page.getByRole('textbox', { name: /Fødselsnummer.*[dD]-nummer/ }).inputValue();
    expect(fnrValue.replace(/\s/g, '')).toBe('08842748500');
  }

  await page.getByRole('textbox', { name: 'Velg måned' }).fill(`01.${thisYear}`);

  await advanceStep(page, submissionMethod);
  await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();
  await page
    .getByRole('radiogroup', { name: /Annen dokumentasjon/ })
    .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
    .check();

  await advanceStep(page, submissionMethod);
  await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();

  // Navigate back to step 1 and advance through to summary again to verify no missing values cause validation errors
  await showAllSteps(page);
  await page.getByRole('link', { name: 'Veiledning', exact: true }).click();
  await advanceStep(page, submissionMethod);
  await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
  if (submissionMethod === 'paper') {
    await expect(page.getByRole('textbox', { name: /Fødselsdato.*dd\.mm\.åååå/ })).toBeVisible();
  } else {
    await expect(page.getByRole('textbox', { name: 'Fornavn' })).toHaveValue('Ola');
    await expect(page.getByRole('textbox', { name: 'Etternavn' })).toHaveValue('Nordmann');
  }

  await advanceStep(page, submissionMethod);
  await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();
  await advanceStep(page, submissionMethod);
  await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();

  const summaryPanel = page
    .getByTestId('form-summary-panel')
    .filter({ has: page.getByRole('heading', { level: 3, name: 'Dine opplysninger', exact: true }) });
  await expect(summaryPanel).toContainText('Fru');
  if (submissionMethod === 'paper') {
    await expect(summaryPanel).toContainText('Kari');
    await expect(summaryPanel).toContainText('Norman');
    await expect(summaryPanel).toContainText('10.05.1995');
    await expect(summaryPanel.getByRole('term').filter({ hasText: 'Folkeregistrert adresse' })).toHaveCount(0);
  } else {
    await expect(summaryPanel).toContainText('Ola');
    await expect(summaryPanel).toContainText('Nordmann');
  }
};

test.describe('Basic form', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(now);
  });

  test.describe('Paper submission', () => {
    test('displays form title, navigates to step 2, and blocks step 3 with focusable validation errors', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/basicform/skjema?sub=paper');

      await expect(page.getByRole('heading', { level: 1, name: 'Skjema for Cypress-testing' })).toBeVisible();
      await expect(page.getByRole('heading', { level: 2, name: 'Veiledning' })).toBeVisible();

      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();

      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
      await expect(
        page.getByRole('heading', { level: 2, name: 'For å gå videre må du rette opp følgende:' }),
      ).toBeVisible();
      await expect(page.getByRole('link', { name: /^Du må fylle ut:/ })).toHaveCount(5);

      await page.getByRole('link', { name: 'Du må fylle ut: Fornavn', exact: true }).click();
      await expect(page.getByRole('textbox', { name: 'Fornavn' })).toBeFocused();
    });

    test('fills in form, visits summary, revisits steps, and verifies summary values', async ({ page }) => {
      await visitForm(page, '/fyllut/basicform/skjema?sub=paper');
      await fillBasicFormAndVerifyRoundtrip(page, 'paper');
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
    });
  });

  test.describe('Digital submission', () => {
    test('creates draft, uses prefilled identity, and verifies summary roundtrip', async ({ page }) => {
      const createDraft = page.waitForResponse(
        (response) => response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/soknad'),
      );
      await visitForm(page, '/fyllut/basicform?sub=digital');
      expect((await createDraft).status()).toBe(200);

      const initialSave = page.waitForResponse(
        (response) => response.request().method() === 'PUT' && response.url().includes('/fyllut/api/send-inn/soknad'),
      );
      await saveAndContinue(page);
      expect((await initialSave).status()).toBe(200);

      await fillBasicFormAndVerifyRoundtrip(page, 'digital');
    });
  });

  test.describe('Submission method chooser', () => {
    test('selects paper submission from chooser and opens paper intro', async ({ page }) => {
      await visitForm(page, '/fyllut/basicform');

      await page.getByRole('link', { name: 'Send i posten', exact: true }).click();
      await expect(page).toHaveURL(/\/basicform(?:\?|\/).*sub=paper/);
      await expect(page.getByRole('heading', { name: 'Introduksjon' })).toBeVisible();
      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Veiledning' })).toBeVisible();
    });

    test('selects digital submission from chooser, creates draft, and opens digital intro', async ({ page }) => {
      await visitForm(page, '/fyllut/basicform');

      const createDraft = page.waitForResponse(
        (response) => response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/soknad'),
      );
      await page.getByRole('link', { name: 'Send digitalt', exact: true }).click();
      expect((await createDraft).status()).toBe(200);
      await expect(page).toHaveURL(/\/basicform(?:\?|\/).*sub=digital/);
      await expect(page.getByRole('heading', { name: 'Introduksjon' })).toBeVisible();

      const initialSave = page.waitForResponse(
        (response) => response.request().method() === 'PUT' && response.url().includes('/fyllut/api/send-inn/soknad'),
      );
      await saveAndContinue(page);
      expect((await initialSave).status()).toBe(200);
      await expect(page.getByRole('heading', { level: 2, name: 'Veiledning' })).toBeVisible();
    });
  });

  test.describe('Multi-component edit roundtrip', () => {
    test('reflects edited and cleared answers on summary page in paper mode', async ({ page }) => {
      const currencies = page.waitForResponse((response) =>
        response.url().includes('/fyllut/api/common-codes/currencies'),
      );
      await visitForm(page, '/fyllut/basicformcustomcomps/dineopplysninger?sub=paper');
      expect((await currencies).ok()).toBeTruthy();

      await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
      await page.getByRole('textbox', { name: 'Fornavn' }).fill('Storm');

      const country = page.getByRole('combobox', { name: 'I hvilket land bor du?' });
      await country.click();
      await country.fill('Norge');
      await page.getByRole('option', { name: 'Norge', exact: true }).click();

      const instrument = page.getByRole('combobox', { name: 'Velg instrument (valgfritt)' });
      await instrument.click();
      await page.getByRole('option', { name: 'Gitar', exact: true }).click();

      const validFrom = page.getByRole('textbox', { name: 'Gyldig fra dato' });
      await validFrom.fill('01.01.2023');
      await validFrom.press('Escape');

      await nextStep(page);
      await expect(page.getByText('Du må fylle ut: Velg valuta', { exact: true })).toHaveCount(2);
      await page.getByRole('link', { name: 'Du må fylle ut: Velg valuta', exact: true }).click();

      const currency = page.getByRole('combobox', { name: 'Velg valuta' });
      await currency.fill('Australsk');
      await page.getByRole('option', { name: 'Australsk dollar (AUD)', exact: true }).click();

      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();
      await page
        .getByRole('radiogroup', { name: /^Annen dokumentasjon/ })
        .getByRole('radio', { name: 'Ja, jeg legger det ved denne søknaden.' })
        .check();
      await page
        .getByRole('radiogroup', { name: /^Bekreftelse på skoleplass/ })
        .getByRole('radio', { name: 'Jeg har levert denne dokumentasjonen tidligere' })
        .check();

      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      await expectSummaryGroup(page, 'Dine opplysninger', [
        { label: 'Fornavn', value: 'Storm' },
        { label: 'I hvilket land bor du?', value: 'Norge' },
        { label: 'Velg valuta', value: 'Australsk dollar (AUD)' },
        { label: 'Velg instrument', value: 'Gitar' },
        { label: 'Gyldig fra dato', value: '01.01.2023' },
        { label: 'Velg frukt', value: 'Fersken' },
      ]);

      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page.getByRole('heading', { level: 2, name: 'Skjemaet er ikke sendt ennå' })).toBeVisible();
      await previousStep(page);

      await editSummaryGroup(page, 'Dine opplysninger');
      await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
      const firstNameInput = page.getByRole('textbox', { name: 'Fornavn' });
      await expect(firstNameInput).toHaveValue('Storm');
      await firstNameInput.fill('Stormzy');

      await currency.focus();
      await currency.press('Backspace');
      await currency.fill('Norsk');
      await page.getByRole('option', { name: 'Norsk krone (NOK)', exact: true }).click();

      await instrument.focus();
      await instrument.press('Backspace');

      await expect(validFrom).toHaveValue('01.01.2023');
      await validFrom.fill('02.01.2023');

      await showAllSteps(page);
      await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      await expectSummaryGroup(page, 'Dine opplysninger', [
        { label: 'Fornavn', value: 'Stormzy' },
        { label: 'I hvilket land bor du?', value: 'Norge' },
        { label: 'Velg valuta', value: 'Norsk krone (NOK)' },
        { label: 'Gyldig fra dato', value: '02.01.2023' },
        { label: 'Velg frukt', value: 'Fersken' },
      ]);
    });

    test('preserves component values across summary roundtrip in digital mode', async ({ page }) => {
      const createDraft = page.waitForResponse(
        (response) => response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/soknad'),
      );
      const currencies = page.waitForResponse((response) =>
        response.url().includes('/fyllut/api/common-codes/currencies'),
      );
      await visitForm(page, '/fyllut/basicformcustomcomps/dineopplysninger?sub=digital');
      expect((await createDraft).status()).toBe(200);
      expect((await currencies).ok()).toBeTruthy();

      await page.getByRole('textbox', { name: 'Fornavn' }).fill('Storm');

      const country = page.getByRole('combobox', { name: 'I hvilket land bor du?' });
      await country.click();
      await country.fill('Norge');
      await page.getByRole('option', { name: 'Norge', exact: true }).click();

      const currency = page.getByRole('combobox', { name: 'Velg valuta' });
      await currency.click();
      await currency.fill('Australsk');
      await page.getByRole('option', { name: 'Australsk dollar (AUD)', exact: true }).click();

      const instrument = page.getByRole('combobox', { name: 'Velg instrument (valgfritt)' });
      await instrument.click();
      await page.getByRole('option', { name: 'Gitar', exact: true }).click();

      const validFrom = page.getByRole('textbox', { name: 'Gyldig fra dato' });
      await validFrom.fill('01.01.2023');
      await validFrom.press('Escape');

      const updateDraft = page.waitForResponse(
        (response) => response.request().method() === 'PUT' && response.url().includes('/fyllut/api/send-inn/soknad'),
      );
      await saveAndContinue(page);
      expect((await updateDraft).ok()).toBeTruthy();

      await showAllSteps(page);
      await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
      await expectSummaryGroup(page, 'Dine opplysninger', [
        { label: 'Fornavn', value: 'Storm' },
        { label: 'I hvilket land bor du?', value: 'Norge' },
        { label: 'Velg valuta', value: 'Australsk dollar (AUD)' },
        { label: 'Velg instrument', value: 'Gitar' },
        { label: 'Gyldig fra dato', value: '01.01.2023' },
        { label: 'Velg frukt', value: 'Fersken' },
      ]);

      await editSummaryGroup(page, 'Dine opplysninger');
      await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
      await expect(page.getByRole('textbox', { name: 'Fornavn' })).toHaveValue('Storm');
      await expect(validFrom).toHaveValue('01.01.2023');
      await expect(
        page.getByRole('radiogroup', { name: 'Velg frukt' }).getByRole('radio', { name: 'Fersken' }),
      ).toBeChecked();

      await country.focus();
      await country.press('ArrowDown');
      await expect(page.getByRole('listbox').getByRole('option', { name: 'Norge', exact: true })).toHaveAttribute(
        'aria-selected',
        'true',
      );
      await country.press('Escape');

      await currency.focus();
      await currency.press('ArrowDown');
      await expect(
        page.getByRole('listbox').getByRole('option', { name: 'Australsk dollar (AUD)', exact: true }),
      ).toHaveAttribute('aria-selected', 'true');
      await currency.press('Escape');

      await instrument.focus();
      await instrument.press('ArrowDown');
      await expect(page.getByRole('listbox').getByRole('option', { name: 'Gitar', exact: true })).toHaveAttribute(
        'aria-selected',
        'true',
      );
    });

    test('supports multiple select, date, and radio rows inside a conditional DataGrid', async ({ page }) => {
      await visitForm(page, '/fyllut/basicformcustomcompsdatagrid/dineopplysninger?sub=paper');

      await page.getByRole('checkbox', { name: 'Avkryssingsboks' }).check();

      const fillRow = async (index: number, row: { select: string; date: string; radio: string }) => {
        const combobox = page.getByRole('combobox', { name: 'Nedtrekksmeny' }).nth(index);
        await combobox.click();
        await page.getByRole('option', { name: row.select, exact: true }).click();

        const dateInput = page.getByRole('textbox', { name: 'Dato (dd.mm.åååå)' }).nth(index);
        await dateInput.fill(row.date);
        await dateInput.press('Escape');

        await page
          .getByRole('radiogroup', { name: 'Bor du i Norge?' })
          .nth(index)
          .getByRole('radio', { name: row.radio, exact: true })
          .check();
      };

      const [firstRow, ...additionalRows] = [
        { select: 'a', date: '10.10.2000', radio: 'Ja' },
        { select: 'b', date: '11.10.2000', radio: 'Nei' },
        { select: 'a', date: '12.10.2000', radio: 'Nei' },
      ];

      await fillRow(0, firstRow);
      for (const [offset, row] of additionalRows.entries()) {
        await page.getByRole('button', { name: 'Legg til', exact: true }).click();
        await fillRow(offset + 1, row);
      }

      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();

      const summaryPanel = page
        .getByTestId('form-summary-panel')
        .filter({ has: page.getByRole('heading', { level: 3, name: 'Dine opplysninger', exact: true }) });
      const terms = summaryPanel.getByRole('term');
      const definitions = summaryPanel.getByRole('definition');
      // Avkryssingsboks + Data Grid container + 3 rows * 3 fields = 11 terms
      await expect(terms).toHaveCount(11);
      await expect(definitions.nth(2)).toContainText('a');
      await expect(definitions.nth(3)).toContainText('10.10.2000');
      await expect(definitions.nth(4)).toContainText('Ja');
      await expect(definitions.nth(5)).toContainText('b');
      await expect(definitions.nth(6)).toContainText('11.10.2000');
      await expect(definitions.nth(7)).toContainText('Nei');
      await expect(definitions.nth(8)).toContainText('a');
      await expect(definitions.nth(9)).toContainText('12.10.2000');
      await expect(definitions.nth(10)).toContainText('Nei');
    });
  });
});
