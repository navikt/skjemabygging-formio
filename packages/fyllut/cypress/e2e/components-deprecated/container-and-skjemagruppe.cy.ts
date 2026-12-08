/*
 * Tests that fields inside containers are displayed on the summary page and populated with stored values
 */
import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';

describe('Container/Beholder og skjemagruppe', () => {
  before(() => {
    cy.configMocksServer();
  });

  beforeEach(() => {
    cy.defaultIntercepts();
    cy.defaultInterceptsMellomlagring();
    cy.mocksRestoreRouteVariants();
  });

  after(() => {
    cy.mocksRestoreRouteVariants();
  });

  describe('Fields inside nested containers', () => {
    // Playwright: packages/fyllut/playwright/e2e/container/container.spec.ts | Container > nested conditional containers > displays values from nested conditional containers on the summary page
    it('is displayed on summary page', () => {
      cy.visit('/fyllut/container123?sub=digital');
      cy.defaultWaits();
      cy.clickStart();
      cy.clickSaveAndContinue();
      cy.findByRole('radiogroup', { name: 'Vis ytre container' }).within(() => {
        cy.findByRole('radio', { name: 'Ja' }).check();
      });
      cy.findByRole('radiogroup', { name: 'Vis indre container' }).within(() => {
        cy.findByRole('radio', { name: 'Ja' }).check();
      });
      cy.findByRole('textbox', { name: 'Ytre tekstfelt (valgfritt)' }).type('Eple');
      cy.findByRole('textbox', { name: 'Indre tekstfelt (valgfritt)' }).type('Banan');
      cy.clickSaveAndContinue();
      cy.findByRole('heading', { name: 'Oppsummering' }).shouldBeVisible();
      cy.findByText('Eple').shouldBeVisible();
      cy.findByText('Banan').shouldBeVisible();
    });

    // Playwright: packages/fyllut/playwright/e2e/container/container.spec.ts | Container > nested conditional containers > hydrates nested container values from a saved digital draft
    it('gets populated with value from mellomlagring', () => {
      cy.mocksUseRouteVariant('get-soknad:container123-complete');
      cy.visit('/fyllut/container123/oppsummering?sub=digital&innsendingsId=defdaa90-ab34-47be-871a-4e410029dcf9');
      cy.defaultWaits();
      cy.findByRole('heading', { name: 'Oppsummering' }).shouldBeVisible();
      cy.findByText('Jeg er ytterst').shouldBeVisible();
      cy.findByText('Jeg er innerst').shouldBeVisible();
      cy.clickEditAnswer('Vis beholdere');
      cy.findByRole('heading', { name: 'Vis beholdere' });
      cy.findByRole('textbox', { name: 'Ytre tekstfelt (valgfritt)' }).should('have.value', 'Jeg er ytterst');
      cy.findByRole('textbox', { name: 'Indre tekstfelt (valgfritt)' }).should('have.value', 'Jeg er innerst');
    });
  });

  describe('Nested skjemagruppe and container/beholder', () => {
    // Playwright: packages/fyllut/playwright/e2e/form-group/form-group.spec.ts | FormGroup > nested form groups and containers > validates required fields inside nested form groups and containers
    it('validates all textfields in nested containers and skjemagruppe', () => {
      cy.visit('/fyllut/testskjemagruppe/skjemagrupper?sub=paper');
      cy.defaultWaits();
      cy.findByRole('textbox', { name: 'Tekstfelt inni skjemagruppe' }).should('be.visible');
      cy.findByRole('textbox', { name: 'Tekstfelt inni skjemagruppe inni skjemagruppe' }).should('be.visible');
      cy.findByRole('textbox', { name: 'Tekstfelt inni skjemagruppe inni container' }).should('be.visible');
      cy.findByRole('textbox', { name: 'Tekstfelt inni container inni skjemagruppe' }).should('be.visible');
      cy.clickNextStep();
      cy.get('[data-cy=error-summary]').should('exist');
      cy.get('[data-cy=error-summary]').within(() => {
        cy.findByRole('link', { name: 'Du må fylle ut: Tekstfelt inni skjemagruppe' }).should('exist');
        cy.findByRole('link', { name: 'Du må fylle ut: Tekstfelt inni skjemagruppe inni skjemagruppe' }).should(
          'exist',
        );
        cy.findByRole('link', { name: 'Du må fylle ut: Tekstfelt inni skjemagruppe inni container' }).should('exist');
        cy.findByRole('link', { name: 'Du må fylle ut: Tekstfelt inni container inni skjemagruppe' }).should('exist');
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/form-group/form-group.spec.ts | FormGroup > nested form groups and containers > shows values from nested form groups and containers on summary and preserves them when returning
    it('populates all textfields in nested containers and skjemagruppe after navigating from summary', () => {
      cy.visit('/fyllut/testskjemagruppe/skjemagrupper?sub=paper');
      cy.defaultWaits();
      cy.findByRole('textbox', { name: 'Tekstfelt inni skjemagruppe' }).type('Apple');
      cy.findByRole('textbox', { name: 'Tekstfelt inni skjemagruppe inni skjemagruppe' }).type('Banana');
      cy.findByRole('textbox', { name: 'Tekstfelt inni skjemagruppe inni container' }).type('Cherry');
      cy.findByRole('textbox', { name: 'Tekstfelt inni container inni skjemagruppe' }).type('Strawberry');
      cy.clickNextStep();
      cy.findByLabelText('Annen dokumentasjon').within(() => {
        cy.findByLabelText('Jeg legger det ved dette skjemaet').check();
      });
      cy.findByRole('textbox', { name: TEXTS.statiske.attachment.attachmentTitle }).type('Dokumentasjon av utgifter');
      cy.clickNextStep();
      cy.findByRole('heading', { name: 'Oppsummering' }).should('exist');
      cy.get('dl')
        .first()
        .within(() => {
          cy.get('dd').eq(1).should('contain.text', 'Apple');
          cy.get('dd').eq(3).should('contain.text', 'Banana');
          cy.get('dd').eq(5).should('contain.text', 'Cherry');
          cy.get('dd').eq(7).should('contain.text', 'Strawberry');
        });
      cy.clickShowAllSteps();
      cy.findByRole('link', { name: 'Skjemagrupper' }).click();
      cy.findByRole('heading', { name: 'Skjemagrupper' }).should('exist');
      cy.findByRole('textbox', { name: 'Tekstfelt inni skjemagruppe' }).should('have.value', 'Apple');
      cy.findByRole('textbox', { name: 'Tekstfelt inni skjemagruppe inni skjemagruppe' }).should(
        'have.value',
        'Banana',
      );
      cy.findByRole('textbox', { name: 'Tekstfelt inni skjemagruppe inni container' }).should('have.value', 'Cherry');
      cy.findByRole('textbox', { name: 'Tekstfelt inni container inni skjemagruppe' }).should(
        'have.value',
        'Strawberry',
      );
    });
  });
});
