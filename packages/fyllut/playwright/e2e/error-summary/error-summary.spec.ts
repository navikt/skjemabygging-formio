import { expect, test } from '../../fixtures/test';
import { nextStep, visitForm } from '../../helpers/form';

test.describe('Error summary', () => {
  test.describe('Panel "Dine opplysninger"', () => {
    test('lists initial validation errors and focuses text field or radio group on link click', async ({ page }) => {
      await visitForm(page, '/fyllut/errorsummary/dineOpplysninger?sub=paper');
      await nextStep(page);

      const errorLinks = page.getByRole('link', { name: /^Du må fylle ut: / });
      await expect(errorLinks).toHaveText([
        'Du må fylle ut: Fornavn',
        'Du må fylle ut: Etternavn',
        'Du må fylle ut: Har du norsk fødselsnummer eller d-nummer?',
      ]);

      await page.getByRole('link', { name: 'Du må fylle ut: Fornavn', exact: true }).click();
      await expect(page.getByRole('textbox', { name: 'Fornavn' })).toBeFocused();

      await page
        .getByRole('link', { name: 'Du må fylle ut: Har du norsk fødselsnummer eller d-nummer?', exact: true })
        .click();
      await expect(page.getByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller d-nummer?' })).toBeFocused();
    });
  });

  test.describe('Panel with data grid', () => {
    test('lists initial validation errors and focuses text field or radio group on link click', async ({ page }) => {
      await visitForm(page, '/fyllut/errorsummary/tv?sub=paper');
      await nextStep(page);

      const errorLinks = page.getByRole('link', { name: /^Du må fylle ut: / });
      await expect(errorLinks).toHaveText(['Du må fylle ut: Serietittel', 'Du må fylle ut: Antall stjerner']);

      await page.getByRole('link', { name: 'Du må fylle ut: Serietittel', exact: true }).click();
      await expect(page.getByRole('textbox', { name: 'Serietittel' })).toBeFocused();

      await page.getByRole('link', { name: 'Du må fylle ut: Antall stjerner', exact: true }).click();
      await expect(page.getByRole('radiogroup', { name: 'Antall stjerner' })).toBeFocused();
    });
  });

  test.describe('Panel with form group', () => {
    test('focuses text field inside form group on error link click', async ({ page }) => {
      await visitForm(page, '/fyllut/errorsummary/brukerundersokelse?sub=paper');
      await expect(page.getByRole('heading', { level: 2, name: 'Brukerundersøkelse' })).toBeVisible();
      await nextStep(page);

      const errorLinks = page.getByRole('link', { name: /^Du må fylle ut: / });
      await expect(errorLinks).toHaveText(['Du må fylle ut: Hvor mange timer per døgn bruker du på skjerm?']);

      await page
        .getByRole('link', { name: 'Du må fylle ut: Hvor mange timer per døgn bruker du på skjerm?', exact: true })
        .click();
      await expect(page.getByRole('textbox', { name: 'Hvor mange timer per døgn bruker du på skjerm?' })).toBeFocused();
    });
  });

  test.describe('Last panel before summary', () => {
    test('shows current-page errors, focuses Førerkort on link click, and proceeds to summary once resolved', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/errorsummary/vedlegg?sub=paper');
      await nextStep(page);
      await expect(page).toHaveURL(/\/fyllut\/errorsummary\/vedlegg/);

      const errorLinks = page.getByRole('link', { name: /^Du må fylle ut: / });
      await expect(errorLinks).toHaveText(['Du må fylle ut: Førerkort', 'Du må fylle ut: Annen dokumentasjon']);

      await page.getByRole('link', { name: 'Du må fylle ut: Førerkort', exact: true }).click();
      await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();
      await expect(page.getByRole('radiogroup', { name: 'Førerkort' })).toBeFocused();
      await expect(page).toHaveURL(/\/fyllut\/errorsummary\/vedlegg/);

      await page
        .getByRole('radiogroup', { name: 'Førerkort' })
        .getByRole('radio', { name: 'Jeg legger det ved dette skjemaet' })
        .check();
      await page
        .getByRole('radiogroup', { name: /^Annen dokumentasjon/ })
        .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
        .check();

      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      await expect(page).toHaveURL(/\/fyllut\/errorsummary\/oppsummering/);
      await expect(
        page.getByText(
          /Nedenfor ser du all informasjon du allerede har fylt inn i skjemaet\. Steg som mangler informasjon er markert med/,
        ),
      ).toBeVisible();
      await expect(page.getByRole('img', { name: 'Opplysninger mangler' }).first()).toBeVisible();
      await expect(page.getByRole('button', { name: 'Gå videre' })).toHaveCount(0);
    });
  });
});
