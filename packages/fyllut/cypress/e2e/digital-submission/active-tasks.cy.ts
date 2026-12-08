/*
 * Tests for when the user has ongoing mellomlagringer or ettersendinger for the form. It should display the active tasks and let the user continue or start a new task.
 */

import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';

const itLetsYouStartANewMellomlagring = () => {
  cy.findByRole('link', { name: TEXTS.statiske.paabegynt.startNewTask }).click();
  cy.wait('@createMellomlagring');
  cy.url().should('include', 'innsendingsId');
};

describe('Active tasks', () => {
  before(() => {
    cy.configMocksServer();
  });

  beforeEach(() => {
    cy.defaultIntercepts();
    cy.defaultInterceptsMellomlagring();
    cy.intercept('GET', '/fyllut/api/send-inn/aktive-opprettede-soknader/*').as('getActiveTasks');
    cy.mocksRestoreRouteVariants();
  });

  after(() => {
    cy.mocksRestoreRouteVariants();
  });

  describe('When creating mellomlagring returns with location header', () => {
    beforeEach(() => {
      cy.mocksUseRouteVariant('post-soknad:already-exists');
    });

    // Playwright: packages/fyllut/playwright/e2e/active-tasks/active-tasks.spec.ts | Active tasks > When draft already exists on creation > redirects to /paabegynt when visiting with sub=digital
    it('redirects to /fyllut/:skjemapath:/paabegynt', () => {
      cy.visit('/fyllut/activetasksmellomlagring?sub=digital');
      cy.wait('@getActiveTasks');
      cy.findByRole('heading', { name: TEXTS.statiske.paabegynt.oneActiveTaskHeading });
    });

    // Playwright: packages/fyllut/playwright/e2e/active-tasks/active-tasks.spec.ts | Active tasks > When draft already exists on creation > redirects to /paabegynt without forceMellomlagring when choosing digital from chooser
    it('redirects to /fyllut/:skjemapath:/paabegynt when digital is selected on the intro page', () => {
      cy.visit('/fyllut/activetasksmellomlagring');
      cy.defaultWaits();
      cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendDigitalLoggedIn }).click();
      cy.wait('@createMellomlagring').its('request.url').should('not.include', 'forceMellomlagring');
      cy.wait('@getActiveTasks');
      cy.findByRole('heading', { name: TEXTS.statiske.paabegynt.oneActiveTaskHeading });
      cy.url().should('include', '/activetasksmellomlagring/paabegynt');
    });
  });

  describe('When user has mellomlagring and ettersending in progress for the form', () => {
    beforeEach(() => {
      cy.mocksUseRouteVariant('get-active-tasks:success');
      cy.visit('/fyllut/activetasksmellomlagring/paabegynt?sub=digital');
      cy.wait('@getActiveTasks');
    });

    // Playwright: packages/fyllut/playwright/e2e/active-tasks/active-tasks.spec.ts | Active tasks > shows both draft and ettersending links and lets the user start a new draft
    it('lets you go to the original mellomlagring and the active ettersending', () => {
      cy.findByRole('link', { name: new RegExp(`${TEXTS.statiske.paabegynt.continueTask}`) })
        .should('have.attr', 'href')
        .and('include', '/activetasksmellomlagring/oppsummering')
        .and('include', 'sub=digital')
        .and('include', 'innsendingsId=f99dc639-add1-468f-b4bb-961cdfd1e599');
      cy.findByRole('link', { name: TEXTS.statiske.paabegynt.sendAttachment })
        .should('have.attr', 'href')
        .and('include', '/minside');
    });

    // Playwright: packages/fyllut/playwright/e2e/active-tasks/active-tasks.spec.ts | Active tasks > shows both draft and ettersending links and lets the user start a new draft
    it('lets you start a new mellomlagring', itLetsYouStartANewMellomlagring);
  });

  // Playwright: packages/fyllut/playwright/e2e/active-tasks/active-tasks.spec.ts | Active tasks > does not create a draft when visiting /paabegynt directly
  it('does not create a draft when visiting the active-tasks route directly', () => {
    cy.intercept('POST', '/fyllut/api/send-inn/soknad*', cy.spy().as('createDraft')).as('createMellomlagring');
    cy.mocksUseRouteVariant('get-active-tasks:success-mellomlagring');
    cy.visit('/fyllut/activetasksmellomlagring/paabegynt?sub=digital');
    cy.wait('@getActiveTasks');
    cy.get('@createDraft').should('not.have.been.called');
  });

  describe('When user has a mellomlagring in progress for the form', () => {
    beforeEach(() => {
      cy.mocksUseRouteVariant('get-active-tasks:success-mellomlagring');
      cy.visit('/fyllut/activetasksmellomlagring/paabegynt?sub=digital');
      cy.wait('@getActiveTasks');
    });

    // Playwright: packages/fyllut/playwright/e2e/active-tasks/active-tasks.spec.ts | Active tasks > shows only draft actions, opens the existing draft summary, and starts a new draft
    it('does not display heading or link for ettersending', () => {
      cy.findByText(TEXTS.statiske.paabegynt.activeTasksBody).should('be.visible');
      cy.findByRole('heading', { name: TEXTS.statiske.paabegynt.sendAttachmentsHeading }).should('not.exist');
      cy.findByText(TEXTS.statiske.paabegynt.sendAttachmentsHeading).should('not.exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/active-tasks/active-tasks.spec.ts | Active tasks > shows only draft actions, opens the existing draft summary, and starts a new draft
    it('lets you go to the original mellomlagring', () => {
      const continueLink = new RegExp(`${TEXTS.statiske.paabegynt.continueTask}`);
      cy.findByRole('link', { name: continueLink }).should('be.visible');
      cy.findByRole('link', { name: continueLink }).click();
      cy.defaultWaits();
      cy.findByRole('heading', { name: 'Oppsummering' });
    });

    // Playwright: packages/fyllut/playwright/e2e/active-tasks/active-tasks.spec.ts | Active tasks > shows only draft actions, opens the existing draft summary, and starts a new draft
    it('lets you start a new mellomlagring', itLetsYouStartANewMellomlagring);
  });

  describe('When user has an active ettersending in progress for the form', () => {
    beforeEach(() => {
      cy.mocksUseRouteVariant('get-active-tasks:success-ettersending');
      cy.visit('/fyllut/activetasksmellomlagring/paabegynt?sub=digital');
      cy.wait('@getActiveTasks');
    });

    // Playwright: packages/fyllut/playwright/e2e/active-tasks/active-tasks.spec.ts | Active tasks > shows only ettersending section and lets the user start a new draft
    it('does not display text for mellomlagring', () => {
      cy.findByRole('heading', { name: TEXTS.statiske.paabegynt.sendAttachmentsHeading }).should('be.visible');
      cy.findByText(TEXTS.statiske.paabegynt.activeTasksBody).should('not.exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/active-tasks/active-tasks.spec.ts | Active tasks > shows only ettersending section and lets the user start a new draft
    it('lets you go to /minside', () => {
      cy.findByRole('link', { name: TEXTS.statiske.paabegynt.sendAttachment })
        .should('have.attr', 'href')
        .and('include', '/minside');
    });

    // Playwright: packages/fyllut/playwright/e2e/active-tasks/active-tasks.spec.ts | Active tasks > shows only ettersending section and lets the user start a new draft
    it('lets you start a new mellomlagring', itLetsYouStartANewMellomlagring);
  });
});
