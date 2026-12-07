import { expect, skipUnlessBuilt, test, type Page } from '@test';
import { visitForm } from '../../helpers/form';
import { expectedEttersendingCoverPage } from './expected';

const formPath = 'pdfstatic';

const visitStaticPdfPage = async (page: Page, search = '') => {
  const staticPdf = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === `/fyllut/api/forms/${formPath}/static-pdfs` &&
      response.request().method() === 'GET',
  );
  await visitForm(page, `/fyllut/${formPath}/pdf${search}`);
  expect((await staticPdf).status()).toBe(200);
};

const downloadStaticPdf = async (page: Page) => {
  const download = page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' &&
      /\/fyllut\/api\/forms\/[^/]+\/static-pdfs\/[^/?]+(?:\?|$)/.test(response.url()),
  );
  await page.getByRole('button', { name: 'Last ned skjema', exact: true }).click();
  const response = await download;
  expect(response.status()).toBe(200);
  const body: unknown = await response.json();
  expect(body).toMatchObject({ pdfBase64: expect.any(String) });
  return response.request().postDataJSON() as { attachments?: string[] };
};

test.describe('Static PDF', () => {
  test.describe('Backend routing', () => {
    test.beforeEach(skipUnlessBuilt);

    test('returns 404 for normal fill-in routes when the form only supports static pdf', async ({ request }) => {
      const response = await request.get(`/fyllut/${formPath}`);
      expect(response.status()).toBe(404);
    });
  });

  test('downloads the pdf with the national identity number and the selected attachment', async ({ page }) => {
    await visitStaticPdfPage(page);

    await page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer', exact: true }).fill('22015614475');
    await page.getByRole('checkbox', { name: 'Vedlegg 1', exact: true }).check();
    await page.getByRole('link', { name: 'Fortsett', exact: true }).click();
    const request = await downloadStaticPdf(page);
    expect(request).toMatchObject({
      languageCode: 'nb',
      attachments: ['vedlegg1'],
      user: { nationalIdentityNumber: '22015614475' },
    });
    expect(request).not.toHaveProperty('type');
  });

  test('downloads the pdf with name, address and the selected attachments', async ({ page }) => {
    await visitStaticPdfPage(page);
    await page.getByRole('radio', { name: 'Person som ikke har fødselsnummer eller d-nummer', exact: true }).check();
    for (const [label, value] of [
      ['Fornavn', 'Ola'],
      ['Etternavn', 'Nordmann'],
      ['Vegadresse', 'Fyrstikkalléen 1'],
      ['Postnummer', '0661'],
      ['Poststed', 'Oslo'],
    ]) {
      await page.getByRole('textbox', { name: label, exact: true }).fill(value);
    }
    await page.getByRole('checkbox', { name: 'Vedlegg 1', exact: true }).check();
    await page.getByRole('checkbox', { name: 'Vedlegg 2', exact: true }).check();
    await page.getByRole('link', { name: 'Fortsett', exact: true }).click();
    const request = await downloadStaticPdf(page);
    expect(request).toMatchObject({
      languageCode: 'nb',
      attachments: ['vedlegg1', 'vedlegg2'],
      user: {
        firstName: 'Ola',
        surname: 'Nordmann',
        address: {
          streetAddress: 'Fyrstikkalléen 1',
          postalName: 'Oslo',
          postalCode: '0661',
          country: { value: 'NO' },
        },
      },
    });
  });

  test('downloads the pdf without attachments when none are selected', async ({ page }) => {
    await visitStaticPdfPage(page);
    await page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer', exact: true }).fill('22015614475');
    await expect(page.getByRole('checkbox', { name: 'Vedlegg 1', exact: true })).toBeVisible();
    await expect(page.getByRole('checkbox', { name: 'Vedlegg 2', exact: true })).toBeVisible();
    await page.getByRole('link', { name: 'Fortsett', exact: true }).click();
    const request = await downloadStaticPdf(page);
    expect(request).toMatchObject({
      languageCode: 'nb',
      user: { nationalIdentityNumber: '22015614475' },
    });
    expect(request.attachments ?? []).toHaveLength(0);
  });

  test('shows all attachments when filter is empty', async ({ page }) => {
    await visitStaticPdfPage(page, '?filter=');
    await expect(page.getByRole('checkbox', { name: 'Vedlegg 1', exact: true })).toBeVisible();
    await expect(page.getByRole('checkbox', { name: 'Vedlegg 2', exact: true })).toBeVisible();
  });

  test('shows only the matching attachment for a single filter code', async ({ page }) => {
    await visitStaticPdfPage(page, '?filter=R4');
    await expect(page.getByRole('checkbox', { name: 'Vedlegg 1', exact: true })).toBeVisible();
    await expect(page.getByRole('checkbox', { name: 'Vedlegg 2', exact: true })).toHaveCount(0);
  });

  test('shows all matching attachments for multiple filter codes and ignores whitespace', async ({ page }) => {
    await visitStaticPdfPage(page, '?filter=%20R4%20,%20,%20K2%20');
    await expect(page.getByRole('checkbox', { name: 'Vedlegg 1', exact: true })).toBeVisible();
    await expect(page.getByRole('checkbox', { name: 'Vedlegg 2', exact: true })).toBeVisible();
  });

  test('ignores unknown filter codes', async ({ page }) => {
    await visitStaticPdfPage(page, '?filter=R4,ZZ');
    await expect(page.getByRole('checkbox', { name: 'Vedlegg 1', exact: true })).toBeVisible();
    await expect(page.getByRole('checkbox', { name: 'Vedlegg 2', exact: true })).toHaveCount(0);
  });

  test('downloads static pdf when no attachments match the filter', async ({ page }) => {
    await visitStaticPdfPage(page, '?filter=ZZ');
    await page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer', exact: true }).fill('22015614475');
    await expect(page.getByRole('checkbox', { name: 'Vedlegg 1', exact: true })).toHaveCount(0);
    await expect(page.getByRole('checkbox', { name: 'Vedlegg 2', exact: true })).toHaveCount(0);
    await page.getByRole('link', { name: 'Fortsett', exact: true }).click();
    const request = await downloadStaticPdf(page);
    expect(request.attachments ?? []).toHaveLength(0);
    expect(request).toMatchObject({ user: { nationalIdentityNumber: '22015614475' } });
  });

  test('supports ettersending after selecting an attachment', async ({ page, expectMockRequest }) => {
    await visitStaticPdfPage(page, '?type=ettersending');
    await expect(page.getByRole('heading', { name: 'Ettersend dokumentasjon', level: 2 })).toBeVisible();
    await page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer', exact: true }).fill('22015614475');
    await page.getByRole('link', { name: 'Fortsett', exact: true }).click();
    await expect(page.getByRole('link', { name: 'Du må fylle ut: Vedlegg' })).toBeVisible();
    await expect(page.getByText('Du må fylle ut: Vedlegg', { exact: true })).toHaveCount(2);
    await page.getByRole('checkbox', { name: 'Vedlegg 1', exact: true }).check();
    const fnr = (
      await page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer', exact: true }).inputValue()
    ).replace(/\s+/g, '');
    await page.getByRole('link', { name: 'Fortsett', exact: true }).click();
    const request = await downloadStaticPdf(page);
    expect(request).toMatchObject({ type: 'ETTERSENDELSE' });
    await expectMockRequest('proxy.foersteside', expectedEttersendingCoverPage(fnr), { strict: true });
    await expect(page.getByText('Fyll ut skjema. Husk å signere til slutt.')).toHaveCount(0);
  });

  test('moves ettersending to the not found page when no attachment matches the filter', async ({ page }) => {
    await visitStaticPdfPage(page, '?type=ettersending&filter=ZZ');
    await expect(page).toHaveURL(/\/404(?:[/?#]|$)/);
  });
});
