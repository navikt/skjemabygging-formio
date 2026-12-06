import { expect, test } from '../../fixtures/test';
import { editSummaryGroup, expectSummaryGroup, nextStep, visitForm } from '../../helpers/form';

const DRAFT_ID = 'a1b2c3d4-1e2f-4a5b-8c9d-0e1f2a3b4c5d';

test.describe('Container', () => {
  test.describe('display', () => {
    test('renders child components, respects hideLabel, and allows interaction', async ({ page }) => {
      await visitForm(page, '/fyllut/container/visning?sub=paper');

      await expect(page.getByText('Beholder med synlig overskrift', { exact: true })).toBeVisible();
      await expect(page.getByText('Beholder med skjult overskrift', { exact: true })).toHaveCount(0);

      const visibleChild = page.getByRole('textbox', { name: 'Tekstfelt i beholder', exact: true });
      const hiddenChild = page.getByRole('textbox', {
        name: 'Tekstfelt i beholder med skjult overskrift',
        exact: true,
      });

      await expect(visibleChild).toBeVisible();
      await expect(hiddenChild).toBeVisible();

      await visibleChild.fill('Testverdi');
      await expect(visibleChild).toHaveValue('Testverdi');
    });
  });

  test.describe('translation', () => {
    test('translates container label and child labels', async ({ page }) => {
      await visitForm(page, '/fyllut/container/visning?sub=paper&lang=en');

      await expect(page.getByText('Beholder med synlig overskrift (en)', { exact: true })).toBeVisible();
      await expect(page.getByRole('textbox', { name: 'Tekstfelt i beholder (en)', exact: true })).toBeVisible();
      await expect(
        page.getByRole('textbox', { name: 'Tekstfelt i beholder med skjult overskrift (en)', exact: true }),
      ).toBeVisible();
    });
  });

  test.describe('nested conditional containers', () => {
    test('displays values from nested conditional containers on the summary page', async ({ page }) => {
      await visitForm(page, '/fyllut/containernested/visBeholdere?sub=paper');

      const outerGroup = page.getByRole('radiogroup', { name: 'Vis ytre container' });
      const innerGroup = page.getByRole('radiogroup', { name: 'Vis indre container' });

      await outerGroup.getByRole('radio', { name: 'Ja' }).check();
      await innerGroup.getByRole('radio', { name: 'Ja' }).check();

      await page.getByRole('textbox', { name: 'Ytre tekstfelt' }).fill('Jeg er ytterst');
      await page.getByRole('textbox', { name: 'Indre tekstfelt' }).fill('Jeg er innerst');

      await nextStep(page);

      await expectSummaryGroup(page, 'Vis beholdere', [
        { label: 'Vis ytre container', value: 'Ja' },
        { label: 'Vis indre container', value: 'Ja' },
        { label: 'Ytre tekstfelt', value: 'Jeg er ytterst' },
        { label: 'Indre tekstfelt', value: 'Jeg er innerst' },
      ]);
    });

    test('hydrates nested container values from a saved digital draft', async ({ page }) => {
      await visitForm(page, `/fyllut/containernested/oppsummering?sub=digital&innsendingsId=${DRAFT_ID}`);

      await expectSummaryGroup(page, 'Vis beholdere', [
        { label: 'Vis ytre container', value: 'Ja' },
        { label: 'Vis indre container', value: 'Ja' },
        { label: 'Ytre tekstfelt', value: 'Jeg er ytterst' },
        { label: 'Indre tekstfelt', value: 'Jeg er innerst' },
      ]);

      await editSummaryGroup(page, 'Vis beholdere');

      await expect(
        page.getByRole('radiogroup', { name: 'Vis ytre container' }).getByRole('radio', { name: 'Ja' }),
      ).toBeChecked();
      await expect(
        page.getByRole('radiogroup', { name: 'Vis indre container' }).getByRole('radio', { name: 'Ja' }),
      ).toBeChecked();
      await expect(page.getByRole('textbox', { name: 'Ytre tekstfelt' })).toHaveValue('Jeg er ytterst');
      await expect(page.getByRole('textbox', { name: 'Indre tekstfelt' })).toHaveValue('Jeg er innerst');
    });
  });
});
