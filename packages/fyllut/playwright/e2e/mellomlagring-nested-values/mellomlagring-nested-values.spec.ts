import { expect, test } from '../../fixtures/test';
import { showAllSteps, visitForm } from '../../helpers/form';

test.describe('Mellomlagring nested values', () => {
  test('populates flat and nested fields from draft for Norwegian business', async ({ page }) => {
    await visitForm(
      page,
      '/fyllut/mellomlagringnestedvalues/dineOpplysninger?sub=digital&innsendingsId=e212cb83-e1da-4134-a228-2809eede2b92',
    );

    await showAllSteps(page);
    await page.getByRole('link', { name: 'Skatteforhold og inntekt' }).click();

    await expect(
      page.getByRole('radiogroup', { name: 'Betaler du skatt til Norge?' }).getByRole('radio', { name: 'Ja' }),
    ).toBeChecked();
    await expect(
      page
        .getByRole('group', { name: 'Hvilken virksomhet får du inntekten fra?' })
        .getByRole('checkbox', { name: 'Norsk virksomhet' }),
    ).toBeChecked();
    await expect(
      page.getByRole('group', { name: 'Hva mottar du?' }).getByRole('checkbox', { name: 'Stipend' }),
    ).toBeChecked();
    await expect(page.getByRole('textbox', { name: 'Hvem utbetaler stipendet?' })).toHaveValue('Lånekassa');
    await expect(page.getByRole('textbox', { name: 'Angi sum' })).toHaveValue('800,00');
    await expect(
      page
        .getByRole('radiogroup', { name: 'Mottar du pensjon (offentlig eller privat)?' })
        .getByRole('radio', { name: 'Nei' }),
    ).toBeChecked();
    await expect(
      page.getByRole('radiogroup', { name: 'Har du andre arbeidsinntekter?' }).getByRole('radio', { name: 'Nei' }),
    ).toBeChecked();
  });

  test('populates flat and nested fields from draft for foreign business', async ({ page }) => {
    await visitForm(
      page,
      '/fyllut/mellomlagringnestedvalues/dineOpplysninger?sub=digital&innsendingsId=a212cb83-e1da-4134-a228-2809eede2b92',
    );

    await showAllSteps(page);
    await page.getByRole('link', { name: 'Skatteforhold og inntekt' }).click();

    await expect(
      page.getByRole('radiogroup', { name: 'Betaler du skatt til Norge?' }).getByRole('radio', { name: 'Ja' }),
    ).toBeChecked();
    await expect(
      page
        .getByRole('group', { name: 'Hvilken virksomhet får du inntekten fra?' })
        .getByRole('checkbox', { name: 'Utenlandsk virksomhet' }),
    ).toBeChecked();
    await expect(
      page.getByRole('group', { name: 'Hva mottar du?' }).getByRole('checkbox', { name: 'Lønn' }),
    ).toBeChecked();
    await expect(page.getByRole('textbox', { name: 'Angi sum' })).toHaveValue('900,00');
    await expect(
      page
        .getByRole('radiogroup', { name: 'Mottar du pensjon (offentlig eller privat)?' })
        .getByRole('radio', { name: 'Nei' }),
    ).toBeChecked();
    await expect(
      page.getByRole('radiogroup', { name: 'Har du andre arbeidsinntekter?' }).getByRole('radio', { name: 'Nei' }),
    ).toBeChecked();
  });
});
