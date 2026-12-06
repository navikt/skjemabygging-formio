import AxeBuilder from '@axe-core/playwright';
import { Page } from '@playwright/test';
import { expect, test } from '../fixtures/test';
import { nextStep, previousStep, unitSelect } from '../helpers/form';
import { selectDecoratorLanguage } from '../helpers/language';

const errorSummary = (page: Page) => page.getByTestId('error-summary');
const summaryPanelHeading = (page: Page, title: string) =>
  page.getByTestId('form-summary-panel').getByRole('heading', { level: 3, name: title });
const identity = (page: Page) => page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer', exact: true });

test.describe('Generated paper journey', () => {
  test('uses keyboard choices, linked errors and heading focus without losing values', async ({ readyPage: page }) => {
    let loads = 0;
    page.on('request', (request) => {
      if (request.url().includes('/api/forms/')) loads += 1;
    });
    await page.goto('/sendinn/sendinnjourney?filter=N1&sub=digital');
    await expect(page).toHaveURL(
      (url) => url.pathname === '/sendinn/sendinnjourney/innsender' && !url.searchParams.has('step'),
    );
    await nextStep(page);
    await expect(errorSummary(page).getByRole('heading')).toBeFocused();
    await expect(errorSummary(page).getByRole('link')).toHaveText(/^Du må fylle ut: .+/);
    await errorSummary(page).getByRole('link').click();
    const identified = page.getByRole('radio', { name: 'Person som har fødselsnummer eller d-nummer', exact: true });
    await expect(identified).toBeFocused();
    await nextStep(page);
    await expect(errorSummary(page).getByRole('heading')).toBeFocused();
    await errorSummary(page).getByRole('link').click();
    await expect(identified).toBeFocused();
    await page.keyboard.press('Space');
    await identity(page).fill('123');
    await expect(identity(page)).toBeFocused();
    await nextStep(page);
    await expect(errorSummary(page).getByRole('heading')).toBeFocused();
    await expect(identity(page)).toHaveValue('123');
    await errorSummary(page).getByRole('link').click();
    await expect(identity(page)).toBeFocused();
    await identity(page).fill('03876399856');
    await expect(errorSummary(page)).toBeHidden();
    await nextStep(page);
    await expect(page).toHaveURL(
      (url) => url.pathname === '/sendinn/sendinnjourney/vedlegg' && !url.searchParams.has('step'),
    );
    await expect(page.getByRole('heading', { level: 2, name: 'Ettersend dokumentasjon', exact: true })).toBeFocused();
    await expect(page.getByRole('checkbox')).toHaveCount(1);
    await expect(page.getByRole('checkbox')).not.toBeChecked();
    await previousStep(page);
    await expect(identity(page)).toHaveValue('038763 99856');
    await nextStep(page);
    await nextStep(page);
    await expect(errorSummary(page).getByRole('link')).toHaveText('Du må velge minst ett vedlegg');
    await expect(
      page
        .getByRole('group', { name: 'Velg hvilken dokumentasjon du skal legge ved', exact: true })
        .getByText('Du må velge minst ett vedlegg', { exact: true }),
    ).toBeVisible();
    await errorSummary(page).getByRole('link').click();
    await expect(page.getByRole('checkbox')).toBeFocused();
    await page.keyboard.press('Space');
    await expect(errorSummary(page)).toBeHidden();
    await nextStep(page);
    await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering', exact: true })).toBeFocused();
    await expect(page).toHaveURL(
      (url) => url.pathname === '/sendinn/sendinnjourney/oppsummering' && !url.searchParams.has('step'),
    );
    await expect(page.getByTestId('form-summary-panel').first()).toContainText('038763');
    await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
    await expect(errorSummary(page)).toBeHidden();
    await expect(page.getByRole('button', { name: 'Last ned førsteside', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: /Send til Nav|Lagre/ })).toHaveCount(0);
    await expect(page).toHaveURL(
      (url) =>
        url.pathname === '/sendinn/sendinnjourney/send-i-posten' &&
        !url.searchParams.has('step') &&
        url.searchParams.get('filter') === 'N1' &&
        url.searchParams.get('sub') === 'digital',
    );
    expect(loads).toBe(1);
    await page.goBack();
    await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering', exact: true })).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('checkbox')).toBeChecked();
    await page.goForward();
    await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering', exact: true })).toBeFocused();
  });

  test('validates unvisited pages from the summary and focuses the linked field', async ({ readyPage: page }) => {
    await page.goto('/sendinn/sendinnjourney/oppsummering');
    await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
    await expect(errorSummary(page).getByRole('heading')).toBeFocused();
    await expect(errorSummary(page).getByRole('link')).toHaveCount(2);
    await expect(
      page.getByRole('heading', { name: 'Du har ikke fylt ut all nødvendig informasjon', exact: true }),
    ).toBeVisible();
    for (const title of ['Hvem gjelder innsendingen for?', 'Ettersend dokumentasjon']) {
      await expect(summaryPanelHeading(page, title)).toHaveAccessibleName(`${title}Opplysninger mangler`);
    }
    await errorSummary(page).getByRole('link').first().click();
    await expect(
      page.getByRole('radio', { name: 'Person som har fødselsnummer eller d-nummer', exact: true }),
    ).toBeFocused();
    await expect(errorSummary(page)).toBeHidden();
    await expect(page).toHaveURL(
      (url) => url.pathname === '/sendinn/sendinnjourney/innsender' && !url.searchParams.has('step') && !url.hash,
    );
  });

  test('marks skipped pages on the summary and continues editing at the first error', async ({ readyPage: page }) => {
    await page.goto('/sendinn/sendinnjourney/vedlegg');
    await page.getByRole('checkbox').first().check();
    await nextStep(page);
    await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering', exact: true })).toBeFocused();
    await expect(errorSummary(page)).toBeHidden();
    await expect(summaryPanelHeading(page, 'Ettersend dokumentasjon')).toHaveAccessibleName('Ettersend dokumentasjon');
    await expect(summaryPanelHeading(page, 'Hvem gjelder innsendingen for?')).toHaveAccessibleName(
      'Hvem gjelder innsendingen for?Opplysninger mangler',
    );
    await page.getByRole('button', { name: 'Fortsett utfylling', exact: true }).click();
    await expect(
      page.getByRole('radio', { name: 'Person som har fødselsnummer eller d-nummer', exact: true }),
    ).toBeFocused();
    await expect(page).toHaveURL((url) => url.pathname === '/sendinn/sendinnjourney/innsender');
  });

  test('reuses paper other-document titles, rejects invalid titles and clears them on deselection', async ({
    readyPage: page,
    useRouteVariant,
  }) => {
    await useRouteVariant('get-form:sendinn-hidden-user-type');
    await page.goto('/sendinn/sendinnjourney/vedlegg?filter=N6');
    await expect(page.getByRole('radio')).toHaveCount(0);
    await expect(page.getByRole('combobox')).toHaveCount(0);
    const choice = page.getByRole('checkbox');
    await nextStep(page);
    await expect(errorSummary(page).getByRole('link')).toHaveText('Du må velge minst ett vedlegg');
    await errorSummary(page).getByRole('link').click();
    await expect(choice).toBeFocused();
    await expect(choice).toHaveAttribute('aria-describedby', /.+/);
    await expect(page.locator('#input-sendinnAttachments')).toContainText('Du må velge minst ett vedlegg');
    await choice.check();
    await expect(page.getByText('Du må velge minst ett vedlegg', { exact: true })).toHaveCount(0);
    const title = page.getByRole('textbox');
    await expect(title).toBeVisible();
    await nextStep(page);
    await expect(errorSummary(page).getByRole('heading')).toBeFocused();
    await errorSummary(page).getByRole('link').click();
    await expect(title).toBeFocused();
    await expect(title).toHaveAttribute('maxlength', '50');
    await title.fill(' ');
    await nextStep(page);
    await expect(errorSummary(page).getByRole('heading')).toBeFocused();
    await expect(title).toHaveValue('');
    await title.fill('Receipt!');
    await nextStep(page);
    await expect(errorSummary(page).getByRole('link')).toHaveText(
      'Gi vedlegget et beskrivende navn inneholder ugyldige tegn',
    );
    await expect(title).toHaveValue('Receipt!');
    await title.fill('Additional evidence');
    await choice.uncheck();
    await expect(title).toBeHidden();
    await nextStep(page);
    await expect(errorSummary(page).getByRole('link')).toHaveCount(1);
    await expect(errorSummary(page).getByRole('link')).toHaveText('Du må velge minst ett vedlegg');
    await choice.check();
    await expect(title).toHaveValue('');
    await title.fill('Additional evidence');
    await expect(page.getByRole('button', { name: /Legg til|Last opp/ })).toHaveCount(0);
    await expect(page.locator('input[type="file"]')).toHaveCount(0);
    await nextStep(page);
    await expect(page.getByTestId('form-summary-panel')).toContainText('Additional evidence');
    await page.getByRole('link', { name: 'Endre svar', exact: true }).click();
    await expect(page).toHaveURL(
      (url) => url.pathname === '/sendinn/sendinnjourney/vedlegg' && url.searchParams.get('filter') === 'N6',
    );
    await expect(title).toHaveValue('Additional evidence');
  });

  test('filters across configured unit types and summarizes the selected unit name', async ({
    readyPage: page,
    useRouteVariant,
  }) => {
    await useRouteVariant('get-form:sendinn-forced-unit');
    await page.goto('/sendinn/sendinnjourney');
    await expect(page.getByRole('radio')).toHaveCount(0);
    await expect(unitSelect(page).getByRole('option')).toHaveText(['Velg enhet', 'Nav Alpha', 'Nav Beta']);
    await nextStep(page);
    await expect(errorSummary(page).getByRole('heading')).toBeFocused();
    await errorSummary(page).getByRole('link').click();
    await expect(unitSelect(page)).toBeFocused();
    await unitSelect(page).selectOption('0202');
    await expect(unitSelect(page)).toBeFocused();
    await nextStep(page);
    await page
      .getByRole('group', { name: /Evidence document/ })
      .getByRole('checkbox')
      .check();
    await nextStep(page);
    await expect(page.getByTestId('form-summary-panel').first()).toContainText('Nav Beta');
    await expect(page.getByTestId('form-summary-panel').first()).not.toContainText('0202');
    await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
    await expect(errorSummary(page)).toBeHidden();
    await previousStep(page);
    await previousStep(page);
    await previousStep(page);
    await expect(unitSelect(page)).toHaveValue('0202');
  });

  test('requires a unit on an unvisited page when validating from the summary', async ({
    readyPage: page,
    useRouteVariant,
  }) => {
    await useRouteVariant('get-form:sendinn-forced-unit');
    await page.goto('/sendinn/sendinnjourney/oppsummering');
    await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
    await expect(errorSummary(page).getByRole('heading')).toBeFocused();
    await errorSummary(page)
      .getByRole('link', { name: 'Du må fylle ut: Velg hvilken Nav-enhet som skal motta innsendingen', exact: true })
      .click();
    await expect(unitSelect(page)).toBeFocused();
  });

  test('falls back to all supported units and never turns a lookup failure into success', async ({
    readyPage: page,
    useRouteVariant,
  }) => {
    await useRouteVariant('get-form:sendinn-forced-unit');
    await useRouteVariant('get-nav-units:error');
    await page.goto('/sendinn/sendinnjourney');
    await expect(page.getByRole('radio')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Prøv igjen', exact: true })).toBeVisible();
    await expect(unitSelect(page).getByRole('option')).toHaveCount(1);
    await nextStep(page);
    await expect(errorSummary(page).getByRole('heading')).toBeFocused();
    await useRouteVariant('get-nav-units:no-matching-types');
    await page.getByRole('button', { name: 'Prøv igjen', exact: true }).click();
    await expect(unitSelect(page).getByRole('option')).toHaveText(['Velg enhet', 'Nav Gamma']);
    await unitSelect(page).selectOption('0303');
    await nextStep(page);
    await page
      .getByRole('group', { name: /Evidence document/ })
      .getByRole('checkbox')
      .check();
    await nextStep(page);
    await expect(page.getByTestId('form-summary-panel').first()).toContainText('Nav Gamma');
  });

  test('retains answers when changing language after global translations failed to load', async ({
    readyPage: page,
    useRouteVariant,
  }) => {
    await page.route('**/sendinn/api/global-translations/en', (route) => route.fulfill({ status: 500 }));
    await useRouteVariant('get-form:sendinn-forced-unit');
    await page.goto('/sendinn/sendinnjourney?filter=N1&lang=en');
    const englishUnit = page.getByRole('combobox', {
      name: 'Select the NAV unit that will process your case',
      exact: true,
    });
    await englishUnit.selectOption('0101');
    await selectDecoratorLanguage(page, 'nb');
    await expect(page.locator('html')).toHaveAttribute('lang', 'nb');
    await expect(unitSelect(page)).toHaveValue('0101');
  });

  test('retains answers and the canonical filter when changing language during navigation', async ({
    readyPage: page,
    useRouteVariant,
  }) => {
    await useRouteVariant('get-form:sendinn-forced-unit');
    await page.goto('/sendinn/sendinnjourney?filter=N1');
    await unitSelect(page).selectOption('0101');
    await selectDecoratorLanguage(page, 'en');
    const englishUnit = page.getByRole('combobox', {
      name: 'Select the NAV unit that will process your case',
      exact: true,
    });
    await expect(englishUnit).toHaveValue('0101');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await nextStep(page);
    await expect(page.getByRole('group', { name: /Evidence document \(en\)/ })).toBeVisible();
    await expect(page.getByRole('checkbox')).toHaveCount(1);
    await page.getByRole('checkbox').check();
    await nextStep(page);
    await expect(page.getByRole('heading', { level: 2, name: 'Summary', exact: true })).toBeFocused();
    await expect(page.getByTestId('form-summary-panel').first()).toContainText('Nav Alpha');
    await expect(page).toHaveURL(
      (url) =>
        url.pathname === '/sendinn/sendinnjourney/oppsummering' &&
        !url.searchParams.has('step') &&
        url.searchParams.get('lang') === 'en' &&
        url.searchParams.get('filter') === 'N1',
    );
    await selectDecoratorLanguage(page, 'nb');
    await expect(page).toHaveURL(
      (url) =>
        url.pathname === '/sendinn/sendinnjourney/oppsummering' &&
        url.searchParams.get('lang') === 'nb' &&
        url.searchParams.get('filter') === 'N1',
    );
    await expect(page.getByTestId('form-summary-panel').first()).toContainText('Nav Alpha');
  });

  test('collects an unidentified person and retries Nav contact lookup without losing other answers', async ({
    readyPage: page,
    useRouteVariant,
  }) => {
    await useRouteVariant('get-nav-units:error');
    await page.goto('/sendinn/sendinnjourney?filter=N1');
    await page.getByRole('radio', { name: 'Person som ikke har fødselsnummer eller d-nummer', exact: true }).check();
    await nextStep(page);
    await expect(errorSummary(page).getByRole('link')).toHaveCount(4);
    await page.getByRole('textbox', { name: 'Fornavn', exact: true }).fill('Alex');
    await page.getByRole('textbox', { name: 'Etternavn', exact: true }).fill('Example');
    await page
      .getByRole('radiogroup', { name: 'Bor du i Norge?', exact: true })
      .getByRole('radio', { name: 'Ja', exact: true })
      .check();
    await page
      .getByRole('radiogroup', { name: 'Er kontaktadressen en vegadresse eller postboksadresse?', exact: true })
      .getByRole('radio', { name: 'Vegadresse', exact: true })
      .check();
    await page.getByRole('textbox', { name: 'Vegadresse', exact: true }).fill('Example street 1');
    await page.getByRole('textbox', { name: 'Postnummer', exact: true }).fill('0123');
    await page.getByRole('textbox', { name: 'Poststed', exact: true }).fill('Oslo');
    const contact = page.getByRole('radiogroup', { name: 'Har du vært i kontakt med Nav om saken?', exact: true });
    await contact.getByRole('radio', { name: 'Ja', exact: true }).check();
    await expect(page.getByRole('button', { name: 'Prøv igjen', exact: true })).toBeVisible();
    await nextStep(page);
    await expect(errorSummary(page).getByRole('link')).toHaveCount(1);
    await expect(page.getByRole('textbox', { name: 'Fornavn', exact: true })).toHaveValue('Alex');
    await useRouteVariant('get-nav-units:success');
    await page.getByRole('button', { name: 'Prøv igjen', exact: true }).click();
    await unitSelect(page).selectOption('0101');
    await contact.getByRole('radio', { name: 'Nei', exact: true }).check();
    await expect(unitSelect(page)).toBeHidden();
    await contact.getByRole('radio', { name: 'Ja', exact: true }).check();
    await expect(unitSelect(page)).toHaveValue('');
    await unitSelect(page).selectOption('0101');
    await nextStep(page);
    await page.getByRole('checkbox').check();
    await nextStep(page);
    const userTypeSummary = page.getByTestId('form-summary-panel').first();
    await expect(userTypeSummary).toContainText('Alex');
    await expect(userTypeSummary).toContainText('Example street 1');
    await expect(userTypeSummary).toContainText('Nav Alpha');
    await previousStep(page);
    await previousStep(page);
    await page.getByRole('radio', { name: 'Person som har fødselsnummer eller d-nummer', exact: true }).check();
    await identity(page).fill('03876399856');
    await nextStep(page);
    await nextStep(page);
    await expect(userTypeSummary).toContainText('038763');
    await expect(userTypeSummary).not.toContainText('Alex');
    await expect(userTypeSummary).not.toContainText('Example street');
    await expect(userTypeSummary).not.toContainText('Nav Alpha');
  });

  test('loads Nav units once and reuses them for the summary', async ({ readyPage: page, useRouteVariant }) => {
    let loads = 0;
    page.on('request', (request) => {
      if (request.url().includes('/api/nav-units')) loads += 1;
    });
    await useRouteVariant('get-form:sendinn-forced-unit');
    await page.goto('/sendinn/sendinnjourney');
    await unitSelect(page).selectOption('0202');
    await nextStep(page);
    await page
      .getByRole('group', { name: /Evidence document/ })
      .getByRole('checkbox')
      .check();
    await nextStep(page);
    await expect(page.getByTestId('form-summary-panel').first()).toContainText('Nav Beta');
    await expect(page.getByRole('button', { name: 'Prøv igjen', exact: true })).toHaveCount(0);
    await previousStep(page);
    await previousStep(page);
    await expect(unitSelect(page)).toHaveValue('0202');
    expect(loads).toBe(1);
  });

  test('blocks empty filtered choices even when navigating directly to the summary', async ({ readyPage: page }) => {
    await page.goto('/sendinn/sendinnjourney/oppsummering?filter=unknown');
    await expect(
      page.getByText('Ingen dokumenter passer med denne lenken. Gå tilbake og kontroller lenken du brukte.'),
    ).toBeVisible();
    await expect(page.getByRole('checkbox')).toHaveCount(0);
    await expect(
      page.getByRole('button', { name: /Instruksjoner for innsending|Neste steg|Last ned|Send til Nav/ }),
    ).toHaveCount(0);
  });

  test('accepts a later document without requiring the first and keeps title errors after the aggregate clears', async ({
    readyPage: page,
    useRouteVariant,
  }) => {
    await useRouteVariant('get-form:sendinn-forced-unit');
    await page.goto('/sendinn/sendinnjourney?lang=en');
    await page.getByRole('combobox').selectOption('0101');
    await nextStep(page);
    await expect(page.getByText('Choose at least one attachment', { exact: true })).toHaveCount(0);
    await nextStep(page);
    const summary = errorSummary(page);
    await expect(summary.getByRole('heading')).toBeFocused();
    await expect(summary.getByRole('link')).toHaveText('Choose at least one attachment');
    const first = page.getByRole('group', { name: /Evidence document/ });
    const later = page.getByRole('group', { name: /Other document/ }).getByRole('checkbox');
    await expect(
      page.locator('#input-sendinnAttachments').getByText('Choose at least one attachment', { exact: true }),
    ).toHaveCount(1);
    await expect(later).toHaveAccessibleDescription(/Choose at least one attachment/);
    await summary.getByRole('link').focus();
    await page.keyboard.press('Enter');
    await expect(first.getByRole('checkbox')).toBeFocused();
    await expect
      .poll(() =>
        page.evaluate(() => document.getAnimations().filter(({ playState }) => playState === 'running').length),
      )
      .toBe(0);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await later.check();
    await expect(later).toBeFocused();
    await expect(page.getByText('Choose at least one attachment', { exact: true })).toHaveCount(0);
    await expect(summary.getByRole('link')).toHaveCount(1);
    await expect(summary.getByRole('link')).not.toHaveText('Choose at least one attachment');
    await nextStep(page);
    await summary.getByRole('link').click();
    await expect(page.getByRole('textbox')).toBeFocused();
    await page.getByRole('textbox').fill('Additional evidence');
    await expect(summary).toBeHidden();
    await expect(first.getByRole('checkbox')).not.toBeChecked();
    await nextStep(page);
    await expect(page.getByTestId('form-summary-panel').first()).toContainText('Nav Alpha');
    await expect(page.getByTestId('form-summary-panel').last()).toContainText('Additional evidence');
  });
});
