import { expect, test } from '@test';
import { visitForm } from '../../helpers/form';

test.describe('Address', () => {
  test('renders and accepts input for Norwegian street address', async ({ page }) => {
    await visitForm(page, '/fyllut/address/norskadresse?sub=paper');

    await expect(page.getByRole('textbox', { name: /C\/O/ })).toBeVisible();
    const street = page.getByRole('textbox', { name: 'Vegadresse', exact: true });
    const postalCode = page.getByRole('textbox', { name: 'Postnummer', exact: true });
    const city = page.getByRole('textbox', { name: 'Poststed', exact: true });

    await street.fill('Testgata 1');
    await postalCode.fill('0001');
    await city.fill('Oslo');

    await expect(street).toHaveValue('Testgata 1');
    await expect(postalCode).toHaveValue('0001');
    await expect(city).toHaveValue('Oslo');
  });

  test('renders fields for post office box address', async ({ page }) => {
    await visitForm(page, '/fyllut/address/postboksadresse?sub=paper');

    await expect(page.getByRole('textbox', { name: /C\/O/ })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Postboks', exact: true })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Postnummer', exact: true })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Poststed', exact: true })).toBeVisible();
  });

  test('renders fields for foreign address', async ({ page }) => {
    await visitForm(page, '/fyllut/address/utenlandskadresse?sub=paper');

    await expect(page.getByRole('textbox', { name: /C\/O/ })).toBeVisible();
    await expect(
      page.getByRole('textbox', { name: 'Vegnavn og husnummer, eller postboks', exact: true }),
    ).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Land', exact: true })).toBeVisible();
  });

  test('switches between Norwegian and foreign address fields via prefillKey choice in paper mode', async ({
    page,
  }) => {
    await visitForm(page, '/fyllut/address/adressevalg?sub=paper');

    const livesInNorway = page.getByRole('radiogroup', { name: 'Bor du i Norge?', exact: true });
    await expect(livesInNorway).toBeVisible();

    await livesInNorway.getByRole('radio', { name: 'Ja', exact: true }).check();
    const contactType = page.getByRole('radiogroup', {
      name: 'Er kontaktadressen en vegadresse eller postboksadresse?',
      exact: true,
    });
    await expect(contactType).toBeVisible();

    await contactType.getByRole('radio', { name: 'Vegadresse', exact: true }).check();
    await expect(page.getByRole('textbox', { name: 'Vegadresse', exact: true })).toBeVisible();

    await livesInNorway.getByRole('radio', { name: 'Nei', exact: true }).check();
    await expect(page.getByRole('combobox', { name: 'Land', exact: true })).toBeVisible();
  });

  test.describe('Address type wizard without prefill', () => {
    test('shows wizard when addressTypeWizard is user', async ({ page }) => {
      await visitForm(page, '/fyllut/address/utenprefillwizarduser?sub=paper');

      await expect(page.getByRole('radiogroup', { name: /Bor du i Norge/ })).toBeVisible();
      await expect(page.getByRole('textbox', { name: 'Vegadresse', exact: true })).toHaveCount(0);
    });

    test('requires addressType when addressTypeWizard is predefined', async ({ page }) => {
      await visitForm(page, '/fyllut/address/utenprefillpredefinedutentype?sub=paper');
      await expect(page.getByRole('heading', { level: 2, name: 'Utenprefillpredefinedutentype' })).toBeVisible();
      await expect(page.getByRole('radiogroup', { name: 'Bor du i Norge?', exact: true })).toHaveCount(0);
      await expect(page.getByRole('textbox', { name: 'Vegadresse', exact: true })).toHaveCount(0);

      await visitForm(page, '/fyllut/address/utenprefillpredefinednorsk?sub=paper');
      await expect(page.getByRole('textbox', { name: 'Vegadresse', exact: true })).toBeVisible();
    });

    test('requires addressType when addressTypeWizard is undefined', async ({ page }) => {
      await visitForm(page, '/fyllut/address/utenprefillundefinedutentype?sub=paper');
      await expect(page.getByRole('heading', { level: 2, name: 'Utenprefillundefinedutentype' })).toBeVisible();
      await expect(page.getByRole('radiogroup', { name: 'Bor du i Norge?', exact: true })).toHaveCount(0);
      await expect(page.getByRole('textbox', { name: 'Vegadresse', exact: true })).toHaveCount(0);

      await visitForm(page, '/fyllut/address/utenprefillundefinednorsk?sub=paper');
      await expect(page.getByRole('textbox', { name: 'Vegadresse', exact: true })).toBeVisible();
    });
  });
});
