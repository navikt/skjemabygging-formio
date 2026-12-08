import { expect, test, type Page } from '@test';
import { nextStep, visitForm } from '../../helpers/form';

const INTRO_CONFIRMATION =
  /Jeg bekrefter at jeg vil svare så riktig som jeg kan|I confirm that I will answer as accurately as I can/;

const startDigitalApplication = async (page: Page) => {
  await visitForm(page, '/fyllut/yourinformation?sub=digital');
  await page.getByRole('checkbox', { name: INTRO_CONFIRMATION }).check();
  await saveAndContinue(page);
  await expect(page.getByRole('heading', { name: 'Dine opplysninger', exact: true })).toBeVisible();
};

const saveAndContinue = async (page: Page) => {
  await page.getByRole('button', { name: 'Lagre og fortsett', exact: true }).click();
};

test.describe('YourInformation', () => {
  test.describe('Digital', () => {
    test('prefills Norwegian resident data across pages and shows clean summary', async ({ page }) => {
      await startDigitalApplication(page);

      await expect(page.getByRole('textbox', { name: 'Fornavn', exact: true })).toHaveValue('Ola');
      await expect(page.getByRole('textbox', { name: 'Etternavn', exact: true })).toHaveValue('Nordmann');
      await expect(page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer', exact: true })).toHaveValue(
        '088427 48500',
      );
      await expect(page.getByRole('textbox', { name: 'Vegadresse', exact: true })).toHaveValue('Testveien 1C');
      await expect(page.getByRole('textbox', { name: 'Postnummer', exact: true })).toHaveValue('1234');
      await expect(page.getByRole('textbox', { name: 'Poststed', exact: true })).toHaveValue('Plassen');
      await expect(page.getByText(/Adressen er hentet fra Folkeregisteret/)).toBeVisible();

      await saveAndContinue(page);
      await expect(page.getByRole('heading', { name: 'Navn', exact: true })).toBeVisible();
      await expect(page.getByRole('textbox', { name: 'Fornavn', exact: true })).toHaveValue('Ola');
      await expect(page.getByRole('textbox', { name: 'Etternavn', exact: true })).toHaveValue('Nordmann');

      await saveAndContinue(page);
      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expect(page.getByRole('definition').filter({ hasText: 'Ola' }).first()).toBeVisible();
      await expect(page.getByRole('definition').filter({ hasText: 'Nordmann' }).first()).toBeVisible();
      await expect(page.getByRole('definition').filter({ hasText: '088427 48500' })).toBeVisible();
      await expect(page.getByRole('definition').filter({ hasText: 'Testveien 1C, 1234 Plassen' })).toBeVisible();
      await expect(page.getByRole('img', { name: /Feil|Advarsel|Informasjon/ })).toHaveCount(0);
    });

    test('does not fail validation on locked empty fields when prefill data is empty', async ({
      page,
      mockEndpoint,
    }) => {
      await mockEndpoint('innsending.prefillData', { json: {} });
      await startDigitalApplication(page);

      const firstName = page.getByRole('textbox', { name: 'Fornavn', exact: true });
      const surname = page.getByRole('textbox', { name: 'Etternavn', exact: true });
      await expect(firstName).toHaveValue('');
      await expect(firstName).toHaveAttribute('readonly', '');
      await expect(surname).toHaveValue('');
      await expect(surname).toHaveAttribute('readonly', '');

      await saveAndContinue(page);
      await expect(page.getByRole('heading', { name: 'Navn', exact: true })).toBeVisible();
      await saveAndContinue(page);
      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expect(page.getByRole('img', { name: /Feil|Advarsel|Informasjon/ })).toHaveCount(0);
    });

    test('prefills foreign USA address and shows formatted address in summary', async ({ page, mockEndpoint }) => {
      await mockEndpoint('innsending.prefillData', 'usa-prefill');
      await startDigitalApplication(page);

      await expect(page.getByRole('radiogroup', { name: 'Bor du i Norge?' })).toHaveCount(0);
      await expect(page.getByRole('textbox', { name: 'Fornavn', exact: true })).toHaveValue('John');
      await expect(page.getByRole('textbox', { name: 'Etternavn', exact: true })).toHaveValue('Doe');
      await expect(page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer', exact: true })).toHaveValue(
        '068825 49354',
      );
      await expect(
        page.getByRole('textbox', { name: 'Vegnavn og husnummer, eller postboks', exact: true }),
      ).toHaveValue('The Landmark Building, 1 Market St');
      await expect(page.getByRole('textbox', { name: 'Postnummer', exact: true })).toHaveValue('94105');
      await expect(page.getByRole('textbox', { name: 'By / stedsnavn', exact: true })).toHaveValue('San Francisco');
      const countryList = page.getByRole('list').filter({
        has: page.getByRole('combobox', { name: 'Skrivebeskyttet Land', exact: true }),
      });
      await expect(countryList.getByRole('listitem').filter({ hasText: 'USA' })).toBeVisible();

      await saveAndContinue(page);
      await expect(page.getByRole('heading', { name: 'Navn', exact: true })).toBeVisible();
      await saveAndContinue(page);
      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expect(
        page
          .getByRole('definition')
          .filter({ hasText: 'The Landmark Building, 1 Market St, 94105 San Francisco, USA' }),
      ).toBeVisible();
    });

    test('overrides saved draft names with current prefill data on both pages', async ({ page }) => {
      const prefill = page.waitForResponse((response) => response.url().includes('/fyllut/api/send-inn/prefill-data'));
      await visitForm(
        page,
        '/fyllut/yourinformation/side1?sub=digital&innsendingsId=d2f41ebc-ba98-4fc5-a195-29b098bf50a7',
      );
      await prefill;

      await expect(page.getByRole('heading', { name: 'Dine opplysninger', exact: true })).toBeVisible();
      await expect(page.getByRole('textbox', { name: 'Fornavn', exact: true })).toHaveValue('Ola');
      await expect(page.getByRole('textbox', { name: 'Etternavn', exact: true })).toHaveValue('Nordmann');
      await expect(page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer', exact: true })).toHaveValue(
        '088427 48500',
      );
      await expect(page.getByRole('textbox', { name: 'Vegadresse', exact: true })).toHaveValue('Testveien 1C');
      await expect(page.getByText(/Adressen er hentet fra Folkeregisteret/)).toBeVisible();

      await saveAndContinue(page);
      await expect(page.getByRole('heading', { name: 'Navn', exact: true })).toBeVisible();
      await expect(page.getByRole('textbox', { name: 'Fornavn', exact: true })).toHaveValue('Ola');
      await expect(page.getByRole('textbox', { name: 'Etternavn', exact: true })).toHaveValue('Nordmann');
    });
  });

  test.describe('Paper', () => {
    test.beforeEach(async ({ page }) => {
      await page.clock.setFixedTime(new Date('2025-06-01T12:00:00Z'));
    });

    test('does not request prefill data in paper mode and handles SSN flow', async ({ page }) => {
      const prefillRequests: string[] = [];
      page.on('request', (request) => {
        if (request.url().includes('/fyllut/api/send-inn/prefill-data')) prefillRequests.push(request.url());
      });

      await visitForm(page, '/fyllut/yourinformation?sub=paper');
      await page.getByRole('checkbox', { name: INTRO_CONFIRMATION }).check();
      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Dine opplysninger', exact: true })).toBeVisible();
      expect(prefillRequests).toEqual([]);

      await page.getByRole('textbox', { name: 'Fornavn', exact: true }).fill('Ola');
      await page.getByRole('textbox', { name: 'Etternavn', exact: true }).fill('Nordmann');
      await page
        .getByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller d-nummer?', exact: true })
        .getByRole('radio', { name: 'Ja', exact: true })
        .check();

      await expect(page.getByText(/Nav sender svar på søknad og annen kommunikasjon/)).toBeVisible();
      await page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer', exact: true }).fill('08842748500');
      await expect(page.getByRole('radiogroup', { name: 'Bor du i Norge?' })).toHaveCount(0);

      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Navn', exact: true })).toBeVisible();
    });

    test('handles no-SSN abroad, Norwegian street, and Norwegian PO box flows', async ({ page }) => {
      await visitForm(page, '/fyllut/yourinformation?sub=paper');
      await page.getByRole('checkbox', { name: INTRO_CONFIRMATION }).check();
      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Dine opplysninger', exact: true })).toBeVisible();

      await page.getByRole('textbox', { name: 'Fornavn', exact: true }).fill('Ola');
      await page.getByRole('textbox', { name: 'Etternavn', exact: true }).fill('Nordmann');
      await page
        .getByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller d-nummer?', exact: true })
        .getByRole('radio', { name: 'Nei', exact: true })
        .check();

      await expect(page.getByText(/Nav sender svar på søknad/)).toHaveCount(0);
      await expect(page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer' })).toHaveCount(0);

      await page.getByRole('textbox', { name: /Fødselsdato/ }).fill('01.01.1980');

      const livesInNorway = page.getByRole('radiogroup', { name: 'Bor du i Norge?', exact: true });
      await livesInNorway.getByRole('radio', { name: 'Nei', exact: true }).check();
      await page.getByRole('textbox', { name: /^C\/O/ }).fill('Til denne personen');
      await page
        .getByRole('textbox', { name: 'Vegnavn og husnummer, eller postboks', exact: true })
        .fill('Testveien 1C');
      await page.getByRole('textbox', { name: /^Bygning/ }).fill('a');
      await page.getByRole('textbox', { name: /^Postnummer/ }).fill('1234');
      await page.getByRole('textbox', { name: /^By \/ stedsnavn/ }).fill('Plassen');
      await page.getByRole('textbox', { name: /^Region/ }).fill('Øst');
      await page.getByRole('combobox', { name: /^Land/ }).fill('Sverige');
      await page.getByRole('option', { name: 'Sverige', exact: true }).click();
      await page.getByRole('textbox', { name: /^Gyldig fra/ }).fill('01.01.2025');
      await page.getByRole('textbox', { name: /^Gyldig til/ }).fill('01.06.2025');
      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Navn', exact: true })).toBeVisible();

      await page.getByRole('button', { name: 'Forrige steg', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Dine opplysninger', exact: true })).toBeVisible();

      await livesInNorway.getByRole('radio', { name: 'Ja', exact: true }).check();
      const contactType = page.getByRole('radiogroup', {
        name: 'Er kontaktadressen en vegadresse eller postboksadresse?',
        exact: true,
      });
      await contactType.getByRole('radio', { name: 'Vegadresse', exact: true }).check();
      await expect(page.getByRole('textbox')).toHaveCount(9);
      await page.getByRole('textbox', { name: 'Vegadresse', exact: true }).fill('Testveien 1C');
      await page.getByRole('textbox', { name: 'Postnummer', exact: true }).fill('1234');
      await page.getByRole('textbox', { name: 'Poststed', exact: true }).fill('Plassen');
      await page.getByRole('textbox', { name: /^Gyldig fra/ }).fill('01.06.2025');
      await page.getByRole('textbox', { name: /^Gyldig til/ }).fill('02.06.2025');
      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Navn', exact: true })).toBeVisible();

      await page.getByRole('button', { name: 'Forrige steg', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Dine opplysninger', exact: true })).toBeVisible();

      await contactType.getByRole('radio', { name: 'Postboksadresse', exact: true }).check();
      await expect(page.getByRole('textbox')).toHaveCount(9);
      await page.getByRole('textbox', { name: 'Postboks', exact: true }).fill('Postboksen');
      await page.getByRole('textbox', { name: 'Postnummer', exact: true }).fill('1234');
      await page.getByRole('textbox', { name: 'Poststed', exact: true }).fill('Plassen');
      await page.getByRole('textbox', { name: /^Gyldig fra/ }).fill('01.06.2025');
      await page.getByRole('textbox', { name: /^Gyldig til/ }).fill('01.12.2025');
      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Navn', exact: true })).toBeVisible();
    });

    test('shows accessible validation errors near birthdate and address radios and moves focus from error links', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/yourinformation?sub=paper');
      await page.getByRole('checkbox', { name: INTRO_CONFIRMATION }).check();
      await nextStep(page);
      await page.getByRole('textbox', { name: 'Fornavn', exact: true }).fill('Ola');
      await page.getByRole('textbox', { name: 'Etternavn', exact: true }).fill('Nordmann');
      await page
        .getByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller d-nummer?', exact: true })
        .getByRole('radio', { name: 'Nei', exact: true })
        .check();

      await nextStep(page);
      const birthdate = page.getByRole('textbox', { name: /Fødselsdato/ });
      const livesInNorway = page.getByRole('radiogroup', { name: 'Bor du i Norge?', exact: true });
      await expect(birthdate).toHaveAccessibleDescription(/Du må fylle ut: Fødselsdato \(dd\.mm\.åååå\)/);
      await expect(livesInNorway.getByRole('radio', { name: 'Ja', exact: true })).toHaveAccessibleDescription(
        'Du må fylle ut: Bor du i Norge?',
      );

      await page.getByRole('link', { name: 'Du må fylle ut: Bor du i Norge?', exact: true }).click();
      await expect(livesInNorway).toBeFocused();

      await birthdate.fill('01.01.1980');
      await livesInNorway.getByRole('radio', { name: 'Ja', exact: true }).check();
      await nextStep(page);

      const contactType = page.getByRole('radiogroup', {
        name: 'Er kontaktadressen en vegadresse eller postboksadresse?',
        exact: true,
      });
      const contactError = 'Du må fylle ut: Er kontaktadressen en vegadresse eller postboksadresse?';
      await expect(
        contactType.getByRole('radio', { name: 'Postboksadresse', exact: true }),
      ).toHaveAccessibleDescription(contactError);
      await page.getByRole('link', { name: contactError, exact: true }).click();
      await expect(contactType).toBeFocused();
    });
  });

  test.describe('Validation', () => {
    test('rejects invalid characters across Norwegian street, Norwegian PO box, and foreign address fields', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/yourinformation?sub=paper');
      await page.getByRole('checkbox', { name: INTRO_CONFIRMATION }).check();
      await nextStep(page);
      await page
        .getByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller d-nummer?', exact: true })
        .getByRole('radio', { name: 'Nei', exact: true })
        .check();

      const livesInNorway = page.getByRole('radiogroup', { name: 'Bor du i Norge?', exact: true });
      await livesInNorway.getByRole('radio', { name: 'Ja', exact: true }).check();
      const contactType = page.getByRole('radiogroup', {
        name: 'Er kontaktadressen en vegadresse eller postboksadresse?',
        exact: true,
      });
      await contactType.getByRole('radio', { name: 'Vegadresse', exact: true }).check();

      await page.getByRole('textbox', { name: 'Fornavn', exact: true }).fill('Ola #<}');
      await page.getByRole('textbox', { name: 'Etternavn', exact: true }).fill('Nordmann #<}');
      await page.getByRole('textbox', { name: /^C\/O/ }).fill('CO #<}');
      await page.getByRole('textbox', { name: 'Vegadresse', exact: true }).fill('Testveien 1C #<}');
      await page.getByRole('textbox', { name: 'Postnummer', exact: true }).fill('abc');
      await page.getByRole('textbox', { name: 'Poststed', exact: true }).fill('Plassen #<}');
      await nextStep(page);

      for (const message of [
        'Fornavn inneholder ugyldige tegn',
        'Etternavn inneholder ugyldige tegn',
        'C/O inneholder ugyldige tegn',
        'Vegadresse inneholder ugyldige tegn',
        'Postnummer må bestå av 4 siffer',
        'Poststed inneholder ugyldige tegn',
      ]) {
        await expect(page.getByRole('link', { name: message, exact: true })).toBeVisible();
      }

      await contactType.getByRole('radio', { name: 'Postboksadresse', exact: true }).check();
      await page.getByRole('textbox', { name: /^C\/O/ }).fill('CO #<}');
      await page.getByRole('textbox', { name: 'Postboks', exact: true }).fill('Testveien 1C #<}');
      await page.getByRole('textbox', { name: 'Postnummer', exact: true }).fill('abcd');
      await page.getByRole('textbox', { name: 'Poststed', exact: true }).fill('Plassen #<}');
      await nextStep(page);

      for (const message of [
        'Postboks inneholder ugyldige tegn',
        'Postnummer må bestå av 4 siffer',
        'Poststed inneholder ugyldige tegn',
      ]) {
        await expect(page.getByRole('link', { name: message, exact: true })).toBeVisible();
      }

      await livesInNorway.getByRole('radio', { name: 'Nei', exact: true }).check();
      await page.getByRole('textbox', { name: /^C\/O/ }).fill('CO #<}');
      await page
        .getByRole('textbox', { name: 'Vegnavn og husnummer, eller postboks', exact: true })
        .fill('Testveien 1C #<}');
      await page.getByRole('textbox', { name: 'Bygning (valgfritt)', exact: true }).fill('bygning 2 #<}');
      await page.getByRole('textbox', { name: 'Postnummer (valgfritt)', exact: true }).fill('abcd #<}');
      await page.getByRole('textbox', { name: 'By / stedsnavn (valgfritt)', exact: true }).fill('By #<}');
      await page.getByRole('textbox', { name: 'Region (valgfritt)', exact: true }).fill('Region #<}');
      await nextStep(page);

      for (const message of [
        'Vegnavn og husnummer, eller postboks inneholder ugyldige tegn',
        'Bygning inneholder ugyldige tegn',
        'Postnummer inneholder ugyldige tegn',
        'By / stedsnavn inneholder ugyldige tegn',
        'Region inneholder ugyldige tegn',
      ]) {
        await expect(page.getByRole('link', { name: message, exact: true })).toBeVisible();
      }
    });

    test('renders English validation messages for no-SSN and SSN paths', async ({ page }) => {
      await visitForm(page, '/fyllut/yourinformation?sub=paper&lang=en');
      await page.getByRole('checkbox', { name: INTRO_CONFIRMATION }).check();
      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Your personal information', exact: true })).toBeVisible();

      await page.getByRole('textbox', { name: 'First name', exact: true }).fill('Ola');
      await page.getByRole('textbox', { name: 'Last name', exact: true }).fill('Nordmann');

      const hasSsn = page.getByRole('radiogroup', {
        name: 'Do you have a Norwegian national identification number or d number?',
        exact: true,
      });
      await hasSsn.getByRole('radio', { name: 'No', exact: true }).check();
      await nextStep(page);

      await expect(
        page.getByRole('link', { name: 'You must fill in: Date of birth (dd.mm.yyyy)', exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole('link', { name: 'You must fill in: Do you live in Norway?', exact: true }),
      ).toBeVisible();

      await hasSsn.getByRole('radio', { name: 'Yes', exact: true }).check();
      await nextStep(page);
      await expect(
        page.getByRole('link', {
          name: 'You must fill in: Norwegian national identification number or D number',
          exact: true,
        }),
      ).toBeVisible();
    });
  });
});
