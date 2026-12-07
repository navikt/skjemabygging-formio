import { Submission, TEXTS } from '@navikt/skjemadigitalisering-shared-domain';

const draftId = '7ba1edc9-8635-47ac-864b-4d9033bb28c9';
const draftUrl = `/fyllut/api/send-inn/soknad/${draftId}`;
const answersUrl = `/fyllut/draftsaverace/answers?sub=digital&innsendingsId=${draftId}`;

const draftResponse = (submission: Submission) => ({
  innsendingsId: draftId,
  hoveddokumentVariant: { document: { data: submission, language: 'nb' } },
  endretDato: '2026-09-29T12:00:00.000Z',
  skalSlettesDato: '2026-10-27T12:00:00.000Z',
});

const deferred = () => {
  let resolve!: () => void;
  const promise = new Cypress.Promise<void>((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
};

describe('Edits during draft saving', () => {
  let storedSubmission: Submission;

  const interceptSaves = (
    first: ReturnType<typeof deferred>,
    { next = first, failOn }: { next?: ReturnType<typeof deferred>; failOn?: number } = {},
  ) => {
    const requests: Submission[] = [];
    cy.intercept('PUT', '/fyllut/api/send-inn/soknad', (request) => {
      requests.push(request.body.submission);
      if (requests.length === failOn) {
        request.reply({ statusCode: 500, body: { message: 'Save failed' } });
        return;
      }
      return (requests.length === 1 ? first.promise : next.promise).then(() => {
        storedSubmission = request.body.submission;
        request.reply(draftResponse(storedSubmission));
      });
    }).as('saveDraft');
    return requests;
  };

  before(() => {
    cy.configMocksServer();
  });

  beforeEach(() => {
    storedSubmission = { data: { answer: 'Initial answer', otherAnswer: 'Other answer' }, selfDeclaration: true };
    cy.mocksRestoreRouteVariants();
    cy.defaultIntercepts();
    cy.intercept('GET', draftUrl, (request) => request.reply(draftResponse(storedSubmission))).as('loadDraft');
    cy.visit(answersUrl);
    cy.defaultWaits();
    cy.wait('@loadDraft');
    cy.findByRole('textbox', { name: 'Answer' }).should('have.value', 'Initial answer');
  });

  // Playwright: packages/fyllut/playwright/e2e/draft-save-race/draft-save-race.spec.ts | Edits during draft saving > waits for the latest edit, uses the latest panel order, and restores the saved answer on resume
  it('waits for the latest edit, uses the latest panel order and restores the saved answer on resume', () => {
    const first = deferred();
    const second = deferred();
    const requests = interceptSaves(first, { next: second });

    cy.clickSaveAndContinue();
    cy.wrap(requests).should('have.length', 1);
    cy.findByRole('textbox', { name: 'Answer' }).clear();
    cy.findByRole('textbox', { name: 'Answer' }).type('Latest answer');
    cy.findByRole('checkbox', { name: /^Show extra page/ }).check();
    cy.then(() => first.resolve());
    cy.wait('@saveDraft');
    cy.wrap(requests).should('have.length', 2);
    cy.findByRole('heading', { name: 'Answers', level: 2 }).should('be.visible');
    cy.then(() => second.resolve());
    cy.wait('@saveDraft').its('request.body.submission.data').should('deep.include', {
      answer: 'Latest answer',
      extraPage: true,
    });
    cy.findByRole('heading', { name: 'Extra page', level: 2 }).should('be.visible');
    cy.wrap(requests).should('have.length', 2);

    cy.visit(answersUrl);
    cy.defaultWaits();
    cy.wait('@loadDraft');
    cy.findByRole('textbox', { name: 'Answer' }).should('have.value', 'Latest answer');
    cy.findByRole('checkbox', { name: /^Show extra page/ }).should('be.checked');
  });

  // Playwright: packages/fyllut/playwright/e2e/draft-save-race/draft-save-race.spec.ts | Edits during draft saving > keeps the latest answer on the page when a follow-up save fails and allows retry
  it('keeps the latest answer on the page when a follow-up save fails and allows retry', () => {
    const first = deferred();
    const requests = interceptSaves(first, { failOn: 2 });

    cy.clickSaveAndContinue();
    cy.wrap(requests).should('have.length', 1);
    cy.findByRole('textbox', { name: 'Answer' }).clear();
    cy.findByRole('textbox', { name: 'Answer' }).type('Keep this answer');
    cy.then(() => first.resolve());
    cy.wait('@saveDraft');
    cy.wait('@saveDraft').its('response.statusCode').should('equal', 500);
    cy.findByText(TEXTS.statiske.mellomlagringError.update.message).should('be.visible');
    cy.findByRole('heading', { name: 'Answers', level: 2 }).should('be.visible');
    cy.findByRole('textbox', { name: 'Answer' }).should('have.value', 'Keep this answer');

    cy.clickSaveAndContinue();
    cy.wait('@saveDraft').its('request.body.submission.data.answer').should('equal', 'Keep this answer');
    cy.findByRole('heading', { name: 'Next page', level: 2 }).should('be.visible');
    cy.wrap(requests).should('have.length', 3);
  });

  // Playwright: packages/fyllut/playwright/e2e/draft-save-race/draft-save-race.spec.ts | Edits during draft saving > revalidates an answer cleared during saving before navigating
  it('revalidates an answer cleared during saving before navigating', () => {
    const first = deferred();
    const requests = interceptSaves(first);

    cy.clickSaveAndContinue();
    cy.wrap(requests).should('have.length', 1);
    cy.findByRole('textbox', { name: 'Answer' }).clear();
    cy.then(() => first.resolve());
    cy.wait('@saveDraft');
    cy.wait('@saveDraft').its('request.body.submission.data.answer').should('equal', '');
    cy.findByRole('heading', { name: 'Answers', level: 2 }).should('be.visible');
    cy.findByRole('link', { name: 'Du må fylle ut: Answer' }).should('be.visible');
    cy.findByRole('textbox', { name: 'Answer' }).should('have.value', '');

    cy.findByRole('textbox', { name: 'Answer' }).type('Valid again');
    cy.clickSaveAndContinue();
    cy.wait('@saveDraft').its('request.body.submission.data.answer').should('equal', 'Valid again');
    cy.findByRole('heading', { name: 'Next page', level: 2 }).should('be.visible');
  });

  // Playwright: packages/fyllut/playwright/e2e/draft-save-race/draft-save-race.spec.ts | Edits during draft saving > does not navigate back from the summary when an earlier page finishes saving
  it('does not navigate back from the summary when an earlier page finishes saving', () => {
    const first = deferred();
    const requests = interceptSaves(first);

    cy.clickSaveAndContinue();
    cy.wrap(requests).should('have.length', 1);
    cy.clickShowAllSteps();
    cy.findByRole('link', { name: 'Oppsummering' }).click();
    cy.findByRole('heading', { name: 'Oppsummering', level: 2 }).should('be.visible');
    cy.then(() => first.resolve());
    cy.wait('@saveDraft');
    cy.findByRole('heading', { name: 'Oppsummering', level: 2 }).should('be.visible');
  });

  // Playwright: packages/fyllut/playwright/e2e/draft-save-race/draft-save-race.spec.ts | Edits during draft saving > submits once on double click and allows retry after failure
  it('submits once on double click and allows retry after failure', { defaultCommandTimeout: 30000 }, () => {
    const save = deferred();
    const requests = interceptSaves(save);
    cy.intercept('POST', `/fyllut/api/send-inn/digital-application/${draftId}`, { statusCode: 503 }).as('submit');

    cy.clickSaveAndContinue();
    cy.wrap(requests).should('have.length', 1);
    cy.clickShowAllSteps();
    cy.findByRole('link', { name: 'Oppsummering' }).click();
    cy.findByRole('button', { name: TEXTS.grensesnitt.navigation.sendToNav }).as('sendButton', { type: 'static' });
    cy.get('@sendButton').dblclick();
    cy.get('@sendButton').should('be.disabled');
    cy.findByRole('button', { name: TEXTS.grensesnitt.navigation.cancelAndDelete }).should('be.disabled');
    cy.get('@submit.all').should('have.length', 0);

    cy.then(() => save.resolve());
    cy.wait('@saveDraft').its('response.statusCode').should('eq', 200);
    cy.wait('@submit').its('response.statusCode').should('eq', 503);
    cy.findByText(TEXTS.statiske.error.serverErrorTitle).should('be.visible');
    cy.get('@submit.all').should('have.length', 1);

    cy.clickSendNav();
    cy.wait('@submit').its('response.statusCode').should('eq', 503);
    cy.get('@submit.all').should('have.length', 2);
  });

  // Playwright: packages/fyllut/playwright/e2e/draft-save-race/draft-save-race.spec.ts | Edits during draft saving > blocks draft saves while submitting and enables saving after failure
  it('blocks draft saves while submitting and enables saving after failure', { defaultCommandTimeout: 30000 }, () => {
    const submit = deferred();
    cy.intercept({ method: 'POST', url: `/fyllut/api/send-inn/digital-application/${draftId}`, times: 1 }, (request) =>
      submit.promise.then(() => request.reply({ statusCode: 503 })),
    ).as('submit');
    cy.intercept('PUT', '/fyllut/api/send-inn/soknad', (request) =>
      request.reply(draftResponse(request.body.submission)),
    ).as('saveDraft');

    cy.clickShowAllSteps();
    cy.findByRole('link', { name: 'Oppsummering' }).click();
    cy.clickSendNav();
    cy.findByRole('button', { name: TEXTS.grensesnitt.navigation.saveDraft }).should('be.disabled');
    cy.findByRole('button', { name: TEXTS.grensesnitt.navigation.cancelAndDelete }).should('be.disabled');
    cy.clickPreviousStep();
    cy.clickSaveAndContinue();

    cy.then(() => submit.resolve());
    cy.wait('@submit').its('response.statusCode').should('eq', 503);
    cy.findByText(TEXTS.statiske.error.serverErrorTitle).should('be.visible');
    cy.get('@saveDraft.all').should('have.length', 0);
    cy.findByRole('button', { name: TEXTS.grensesnitt.navigation.saveDraft }).should('be.enabled');
    cy.findByRole('button', { name: TEXTS.grensesnitt.navigation.cancelAndDelete }).should('be.enabled');
    cy.clickSaveAndContinue();
    cy.wait('@saveDraft').its('response.statusCode').should('eq', 200);
    cy.findByRole('heading', { name: 'Oppsummering', level: 2 }).should('be.visible');
  });

  // Playwright: packages/fyllut/playwright/e2e/draft-save-race/draft-save-race.spec.ts | Edits during draft saving > requires the self-declaration if it is unchecked while the introduction is saving
  it('requires the self-declaration if it is unchecked while the introduction is saving', () => {
    const declarationError = 'Du må bekrefte at du vil svare så riktig som du kan.';
    const first = deferred();
    const requests = interceptSaves(first);
    cy.visit(`/fyllut/draftsaverace?sub=digital&innsendingsId=${draftId}`);
    cy.defaultWaits();
    cy.wait('@loadDraft');
    cy.findByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).should('be.checked');

    cy.clickStart();
    cy.wrap(requests).should('have.length', 1);
    cy.findByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).uncheck();
    cy.then(() => first.resolve());
    cy.wait('@saveDraft');
    cy.wait('@saveDraft').its('request.body.submission.selfDeclaration').should('equal', false);
    cy.findByText(declarationError).should('be.visible');
    cy.findByRole('checkbox', {
      name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/,
      description: declarationError,
    }).should('not.be.checked');
    cy.location('pathname').should('equal', '/fyllut/draftsaverace');
    cy.findByRole('heading', { name: 'Introduksjon', level: 2 }).should('be.visible');

    cy.clickIntroPageConfirmation();
    cy.findByText(declarationError).should('not.exist');
    cy.clickStart();
    cy.wait('@saveDraft').its('request.body.submission.selfDeclaration').should('equal', true);
    cy.findByRole('heading', { name: 'Answers', level: 2 }).should('be.visible');
  });
});
