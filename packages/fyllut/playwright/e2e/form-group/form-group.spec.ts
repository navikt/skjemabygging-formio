import { expect, test } from '../../fixtures/test';
import { nextStep, showAllSteps, visitForm } from '../../helpers/form';

test.describe('FormGroup', () => {
  test.describe('display', () => {
    test('renders group legend, description, and interactable child components', async ({ page }) => {
      await visitForm(page, '/fyllut/formgroup/visning?sub=paper');

      const firstGroup = page.getByRole('group', { name: 'Skjemagruppe', exact: true });
      await expect(firstGroup).toBeVisible();

      const firstInput = firstGroup.getByRole('textbox', { name: 'Tekstfelt i gruppe', exact: true });
      await expect(firstInput).toBeVisible();
      await firstInput.fill('Verdi i gruppe');
      await expect(firstInput).toHaveValue('Verdi i gruppe');

      const describedGroup = page.getByRole('group', {
        name: 'Skjemagruppe med beskrivelse Dette er en beskrivelse av gruppen',
        exact: true,
      });
      await expect(describedGroup).toBeVisible();
      await expect(describedGroup.getByText('Dette er en beskrivelse av gruppen', { exact: true })).toBeVisible();
      await expect(
        describedGroup.getByRole('textbox', { name: 'Tekstfelt i gruppe med beskrivelse', exact: true }),
      ).toBeVisible();
    });
  });

  test.describe('translation', () => {
    test('translates legend, description, and child labels', async ({ page }) => {
      await visitForm(page, '/fyllut/formgroup/visning?sub=paper&lang=en');

      const firstGroup = page.getByRole('group', { name: 'Skjemagruppe (en)', exact: true });
      await expect(firstGroup).toBeVisible();
      await expect(firstGroup.getByRole('textbox', { name: 'Tekstfelt i gruppe (en)', exact: true })).toBeVisible();

      const describedGroup = page.getByRole('group', {
        name: 'Skjemagruppe med beskrivelse (en) Dette er en beskrivelse av gruppen (en)',
        exact: true,
      });
      await expect(describedGroup).toBeVisible();
      await expect(describedGroup.getByText('Dette er en beskrivelse av gruppen (en)', { exact: true })).toBeVisible();
    });
  });

  test.describe('nested form groups and containers', () => {
    test('validates required fields inside nested form groups and containers', async ({ page }) => {
      await visitForm(page, '/fyllut/formgroupnested/skjemagrupper?sub=paper');

      await nextStep(page);

      await expect(
        page.getByRole('heading', { level: 2, name: 'For å gå videre må du rette opp følgende:', exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole('link', { name: 'Du må fylle ut: Tekstfelt inni skjemagruppe', exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole('link', {
          name: 'Du må fylle ut: Tekstfelt inni skjemagruppe inni skjemagruppe',
          exact: true,
        }),
      ).toBeVisible();
      await expect(
        page.getByRole('link', { name: 'Du må fylle ut: Tekstfelt inni skjemagruppe inni container', exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole('link', { name: 'Du må fylle ut: Tekstfelt inni container inni skjemagruppe', exact: true }),
      ).toBeVisible();
    });

    test('shows values from nested form groups and containers on summary and preserves them when returning', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/formgroupnested/skjemagrupper?sub=paper');

      const field1 = page.getByRole('textbox', { name: 'Tekstfelt inni skjemagruppe', exact: true });
      const field2 = page.getByRole('textbox', { name: 'Tekstfelt inni skjemagruppe inni skjemagruppe', exact: true });
      const field3 = page.getByRole('textbox', { name: 'Tekstfelt inni skjemagruppe inni container', exact: true });
      const field4 = page.getByRole('textbox', { name: 'Tekstfelt inni container inni skjemagruppe', exact: true });

      await field1.fill('tekstfeltInniSkjemagruppe');
      await field2.fill('tekstfeltInniSkjemagruppeInniSkjemagruppe');
      await field3.fill('tekstfeltInniSkjemagruppeInniContainer');
      await field4.fill('tekstfeltInniContainerInniSkjemagruppe');

      await nextStep(page);
      await page
        .getByRole('radiogroup', { name: /Annen dokumentasjon/ })
        .getByRole('radio', { name: /Nei/ })
        .check();
      await nextStep(page);

      const summaryPanel = page
        .getByTestId('form-summary-panel')
        .filter({ has: page.getByRole('heading', { level: 3, name: 'Skjemagrupper', exact: true }) });
      await expect(summaryPanel).toHaveCount(1);
      for (const [label, value] of [
        ['Tekstfelt inni skjemagruppe', 'tekstfeltInniSkjemagruppe'],
        ['Tekstfelt inni skjemagruppe inni skjemagruppe', 'tekstfeltInniSkjemagruppeInniSkjemagruppe'],
        ['Tekstfelt inni skjemagruppe inni container', 'tekstfeltInniSkjemagruppeInniContainer'],
        ['Tekstfelt inni container inni skjemagruppe', 'tekstfeltInniContainerInniSkjemagruppe'],
      ]) {
        await expect(summaryPanel.getByRole('term').filter({ hasText: new RegExp(`^${label}$`) })).toBeVisible();
        await expect(summaryPanel.getByRole('definition').filter({ hasText: new RegExp(`^${value}$`) })).toBeVisible();
      }

      await showAllSteps(page);
      await page.getByRole('link', { name: 'Skjemagrupper' }).click();

      await expect(field1).toHaveValue('tekstfeltInniSkjemagruppe');
      await expect(field2).toHaveValue('tekstfeltInniSkjemagruppeInniSkjemagruppe');
      await expect(field3).toHaveValue('tekstfeltInniSkjemagruppeInniContainer');
      await expect(field4).toHaveValue('tekstfeltInniContainerInniSkjemagruppe');
    });
  });
});
