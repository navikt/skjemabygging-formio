import { expect, test } from '@test';
import { visitForm } from '../../helpers/form';

const EXISTING_DRAFT_ID = '11111111-add1-468f-b4bb-961cdfd1e599';

test.describe('Active tasks', () => {
  test.describe('When draft already exists on creation', () => {
    test('redirects to /paabegynt when visiting with sub=digital', async ({ page, mockEndpoint }) => {
      await mockEndpoint('innsending.createDraft', 'already-exists');
      await mockEndpoint('innsending.activeTasks', 'only-draft');
      const activeTasks = page.waitForResponse(
        (response) =>
          response.request().method() === 'GET' &&
          response.url().includes('/fyllut/api/send-inn/aktive-opprettede-soknader/'),
      );
      await visitForm(page, '/fyllut/activetasks?sub=digital');
      expect((await activeTasks).status()).toBe(200);

      await expect(page).toHaveURL(/\/fyllut\/activetasks\/paabegynt/);
      await expect(page.getByRole('heading', { name: 'Du har ett påbegynt utkast' })).toBeVisible();
    });

    test('redirects to /paabegynt without forceMellomlagring when choosing digital from chooser', async ({
      page,
      mockEndpoint,
    }) => {
      await mockEndpoint('innsending.createDraft', 'already-exists');
      await mockEndpoint('innsending.activeTasks', 'only-draft');
      await visitForm(page, '/fyllut/activetasks');

      const createDraft = page.waitForRequest(
        (request) => request.method() === 'POST' && request.url().includes('/fyllut/api/send-inn/soknad'),
      );
      const activeTasks = page.waitForResponse(
        (response) =>
          response.request().method() === 'GET' &&
          response.url().includes('/fyllut/api/send-inn/aktive-opprettede-soknader/'),
      );
      await page.getByRole('link', { name: 'Send digitalt' }).click();

      expect((await createDraft).url()).not.toContain('forceMellomlagring');
      expect((await activeTasks).status()).toBe(200);
      await expect(page).toHaveURL(/\/activetasks\/paabegynt/);
      await expect(page.getByRole('heading', { name: 'Du har ett påbegynt utkast' })).toBeVisible();
    });
  });

  test('does not create a draft when visiting /paabegynt directly', async ({ page, mockEndpoint }) => {
    await mockEndpoint('innsending.activeTasks', 'only-draft');
    const createRequests: string[] = [];
    page.on('request', (request) => {
      if (request.method() === 'POST' && request.url().includes('/fyllut/api/send-inn/soknad')) {
        createRequests.push(request.url());
      }
    });

    const activeTasks = page.waitForResponse(
      (response) =>
        response.request().method() === 'GET' &&
        response.url().includes('/fyllut/api/send-inn/aktive-opprettede-soknader/'),
    );
    await visitForm(page, '/fyllut/activetasks/paabegynt?sub=digital');
    expect((await activeTasks).status()).toBe(200);

    await expect(page.getByRole('heading', { name: 'Du har ett påbegynt utkast' })).toBeVisible();
    expect(createRequests).toEqual([]);
  });

  test('shows both draft and ettersending links and lets the user start a new draft', async ({
    page,
    mockEndpoint,
  }) => {
    await mockEndpoint('innsending.activeTasks', 'draft-and-ettersending');
    await visitForm(page, '/fyllut/activetasks/paabegynt?sub=digital');

    const continueLink = page.getByRole('link', { name: 'Fortsett på utkast' });
    await expect(continueLink).toHaveAttribute(
      'href',
      new RegExp(`/activetasks/oppsummering.*sub=digital.*innsendingsId=${EXISTING_DRAFT_ID}`),
    );
    await expect(page.getByRole('link', { name: 'Ettersend vedlegg' })).toHaveAttribute('href', /\/minside/);

    const createDraft = page.waitForResponse(
      (response) => response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/soknad'),
    );
    await page.getByRole('link', { name: 'Start på ny' }).click();
    expect((await createDraft).status()).toBe(200);
    await expect(page).toHaveURL(/innsendingsId=/);
  });

  test('shows only draft actions, opens the existing draft summary, and starts a new draft', async ({
    page,
    mockEndpoint,
  }) => {
    await mockEndpoint('innsending.activeTasks', 'only-draft');
    await visitForm(page, '/fyllut/activetasks/paabegynt?sub=digital');

    await expect(page.getByRole('heading', { name: 'Du har ett påbegynt utkast' })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Du har en eller flere innsendte søknader som mangler vedlegg' }),
    ).toHaveCount(0);

    await page.getByRole('link', { name: 'Fortsett på utkast' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
    await expect(page.getByText('Ola Nordmann')).toBeVisible();

    await visitForm(page, '/fyllut/activetasks/paabegynt?sub=digital');
    const createDraft = page.waitForResponse(
      (response) => response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/soknad'),
    );
    await page.getByRole('link', { name: 'Start på ny' }).click();
    expect((await createDraft).status()).toBe(200);
    await expect(page).toHaveURL(/innsendingsId=/);
  });

  test('shows only ettersending section and lets the user start a new draft', async ({ page, mockEndpoint }) => {
    await mockEndpoint('innsending.activeTasks', 'only-ettersending');
    await visitForm(page, '/fyllut/activetasks/paabegynt?sub=digital');

    await expect(
      page.getByRole('heading', { name: 'Du har en eller flere innsendte søknader som mangler vedlegg' }),
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Du har ett påbegynt utkast' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Ettersend vedlegg' })).toHaveAttribute('href', /\/minside/);

    const createDraft = page.waitForResponse(
      (response) => response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/soknad'),
    );
    await page.getByRole('link', { name: 'Start på ny' }).click();
    expect((await createDraft).status()).toBe(200);
    await expect(page).toHaveURL(/innsendingsId=/);
  });
});
