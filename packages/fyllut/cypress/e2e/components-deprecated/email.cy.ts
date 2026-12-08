import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';

describe('Email', () => {
  beforeEach(() => {
    cy.defaultIntercepts();
    cy.visit('/fyllut/eml123456/veiledning?sub=paper');
    cy.defaultWaits();
  });

  describe('Validation', () => {
    // Playwright: packages/fyllut/playwright/e2e/email/email.spec.ts | Email > Form > fills out the form, preserves trimmed values when editing from summary, and downloads submitted values
    it('Allows valid mail address', () => {
      cy.findByRole('textbox', { name: 'E-post' }).should('exist').type('test@mail.no');
      cy.clickNextStep();

      cy.get('[data-cy=error-summary]').should('not.exist');
      cy.findByRole('heading', { name: 'Vedlegg' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/email/email.spec.ts | Email > Validation > requires only the required email and moves focus from the error link
    it('Shows error when mail address is required', () => {
      cy.findByRole('textbox', { name: 'E-post' }).should('exist');
      cy.clickNextStep();

      cy.get('[data-cy=error-summary]')
        .should('exist')
        .within(() => {
          cy.findByRole('link', { name: 'Du må fylle ut: E-post' }).should('exist');
        });
    });

    // Playwright: packages/fyllut/playwright/e2e/email/email.spec.ts | Email > Validation > rejects invalid email formats and moves focus from the error link
    it('Shows error when invalid mail address', () => {
      cy.findByRole('textbox', { name: 'E-post' }).should('exist').type('test@mail');
      cy.clickNextStep();

      cy.get('[data-cy=error-summary]')
        .should('exist')
        .within(() => {
          cy.findByRole('link', {
            name: 'E-post må være en gyldig epost-adresse (for eksempel navn@eksempel.no)',
          }).should('exist');
        });
    });
  });

  describe('Focus', () => {
    // Playwright: packages/fyllut/playwright/e2e/email/email.spec.ts | Email > Validation > requires only the required email and moves focus from the error link
    it('Puts focus on mail input', () => {
      cy.findByRole('textbox', { name: 'E-post' }).should('exist').type('test@mail');
      cy.clickNextStep();

      cy.get('[data-cy=error-summary]')
        .should('exist')
        .within(() => {
          cy.findByRole('link', { name: 'E-post må være en gyldig epost-adresse (for eksempel navn@eksempel.no)' })
            .should('exist')
            .click();
        });

      cy.findByRole('textbox', { name: 'E-post' }).should('exist').should('have.focus').type('.no');

      cy.clickNextStep();
      cy.findByRole('heading', { name: 'Vedlegg' }).should('exist');
    });
  });

  describe('Submission', () => {
    // Playwright: packages/fyllut/playwright/e2e/email/email.spec.ts | Email > Form > fills out the form, preserves trimmed values when editing from summary, and downloads submitted values
    it('Keeps value when navigating back from summary', () => {
      cy.findByRole('textbox', { name: 'E-post' }).should('exist').type(' test@mail.no   ');
      cy.clickNextStep();

      cy.findByRole('heading', { name: 'Vedlegg' }).should('exist');
      cy.findAllByRole('radiogroup')
        .should('exist')
        .should('have.length', 4)
        .each((radiogroup) => {
          cy.wrap(radiogroup).findByRole('radio', { name: 'Jeg legger det ved dette skjemaet' }).check();
        });
      cy.findByRole('textbox', { name: TEXTS.statiske.attachment.attachmentTitle }).type('Dokumentasjon av utgifter');
      cy.clickNextStep();

      cy.findByRole('heading', { name: 'Oppsummering' }).should('exist');
      cy.clickEditAnswer('Veiledning');

      cy.findByRole('textbox', { name: 'E-post' }).should('exist').should('have.value', 'test@mail.no');
    });
  });
});
