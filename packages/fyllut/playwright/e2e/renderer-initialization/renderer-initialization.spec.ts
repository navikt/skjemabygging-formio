import { expect, test } from '@test';
import { showAllSteps, visitForm } from '../../helpers/form';

const draftId = 'a5230708-d0b1-4d2f-b30a-6c6519e67027';

test.describe('Renderer initialization redirects', () => {
  test('consumes a draft redirect once and retains initialization and edits across page navigation', async ({
    page,
    mockEndpoint,
  }) => {
    await mockEndpoint('innsending.createDraft', 'saved-draft');

    const requests = { create: 0, load: 0 };
    page.on('request', (request) => {
      if (request.method() === 'POST' && request.url().includes('/fyllut/api/send-inn/soknad')) {
        requests.create += 1;
      }
      if (request.method() === 'GET' && request.url().includes(`/fyllut/api/send-inn/soknad/${draftId}`)) {
        requests.load += 1;
      }
    });

    const createDraft = page.waitForResponse(
      (response) => response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/soknad'),
    );
    const loadDraft = page.waitForResponse(
      (response) =>
        response.request().method() === 'GET' && response.url().includes(`/fyllut/api/send-inn/soknad/${draftId}`),
    );

    await visitForm(page, '/fyllut/rendererinitialization/first?sub=digital');
    expect((await createDraft).status()).toBe(201);
    expect((await loadDraft).status()).toBe(200);

    await expect(page).toHaveURL(new RegExp(`innsendingsId=${draftId}`));
    const answerInput = page.getByRole('textbox', { name: /^Answer/ });
    await expect(answerInput).toHaveValue('Saved answer');
    await answerInput.fill('Unsaved edit');

    await showAllSteps(page);
    await page.getByRole('link', { name: 'Second page', exact: true }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Second page' })).toBeVisible();

    await page.getByRole('link', { name: 'First page', exact: true }).click();
    await expect(answerInput).toHaveValue('Unsaved edit');
    expect(requests).toEqual({ create: 1, load: 1 });
  });
});
