/*
 * Tests that the checkbox component (react) renders and functions correctly
 */

import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';
import { expect } from 'chai';

describe('Checkbox', () => {
  before(() => {
    cy.configMocksServer();
  });

  after(() => {
    cy.mocksRestoreRouteVariants();
  });

  describe('Paper', () => {
    beforeEach(() => {
      cy.defaultIntercepts();
      cy.visit('/fyllut/checkboxtest/checkboxPage?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/checkbox/checkbox.spec.ts | Checkbox > Form > shows only checked checkboxes in the summary and downloads the submitted booleans
    it('should check all checkboxes and show correct values in summary', () => {
      cy.findByRole('checkbox', { name: 'Normal checkbox (valgfritt)' }).check();
      cy.findByRole('checkbox', { name: 'Required checkbox' }).check();
      cy.findByRole('checkbox', { name: 'Checkbox description (valgfritt)' }).check();

      cy.clickNextStep();

      cy.findByRole('radio', { name: 'Jeg legger det ved dette skjemaet' }).check();
      cy.findByRole('textbox', { name: TEXTS.statiske.attachment.attachmentTitle }).type('Dokumentasjon av utgifter');

      cy.clickNextStep();

      // Summary
      cy.get('dl')
        .first()
        .within(() => {
          // All checkboxes are shown in summary (does not include readOnly checkbox that is not checked)
          cy.get('dt').eq(0).should('contain.text', 'Normal checkbox');
          cy.get('dt').eq(1).should('contain.text', 'Required checkbox');
          cy.get('dt').eq(2).should('contain.text', 'ReadOnly checkbox checked');
          cy.get('dt').eq(3).should('contain.text', 'Checkbox description');
        });
    });

    // Playwright: packages/fyllut/playwright/e2e/checkbox/checkbox.spec.ts | Checkbox > Form > shows only checked checkboxes in the summary and downloads the submitted booleans
    it('should check only required checkboxes and show corect values in summary', () => {
      cy.findByRole('checkbox', { name: 'Required checkbox' }).check();

      cy.clickNextStep();

      cy.findByRole('radio', { name: 'Jeg legger det ved dette skjemaet' }).check();
      cy.findByRole('textbox', { name: TEXTS.statiske.attachment.attachmentTitle }).type('Dokumentasjon av utgifter');

      cy.clickNextStep();

      // Summary
      cy.get('dl')
        .first()
        .within(() => {
          // All checkboxes are shown in summary (does not include readOnly checkbox that is not checked)
          cy.get('dt').eq(0).should('contain.text', 'Required checkbox');
          cy.get('dt').eq(1).should('contain.text', 'ReadOnly checkbox checked');
        });
    });

    // Playwright: packages/fyllut/playwright/e2e/checkbox/checkbox.spec.ts | Checkbox > Validation > requires only the required checkbox and moves focus from the error link
    it('should show error for required checkbox', () => {
      cy.clickNextStep();

      // Error summary
      cy.get('[data-cy=error-summary]')
        .should('exist')
        .within(() => {
          cy.findByRole('link', { name: 'Du må fylle ut: Required checkbox' }).should('exist');
        });

      // Component error
      cy.findAllByText('Du må fylle ut: Required checkbox').should('have.length', 2);
    });

    // Playwright: packages/fyllut/playwright/e2e/checkbox/checkbox.spec.ts | Checkbox > Display > renders checkboxes with descriptions, extended descriptions, and read-only states
    it('should show description', () => {
      cy.findByText('Normal description text').should('exist');
      cy.findByRole('button', { name: 'Extended description' }).should('exist');
      cy.findByRole('button', { name: 'Extended description' }).click();
      cy.findByText('Extended description text').should('exist');
    });
  });

  describe('Digital', () => {
    // Playwright: packages/fyllut/playwright/e2e/checkbox/checkbox.spec.ts | Checkbox > Form > hydrates saved checkbox states from a digital draft and sends updated booleans on save
    it('should have correct submission values', () => {
      cy.defaultIntercepts();
      cy.visit('/fyllut/checkboxtest/checkboxPage?sub=digital');
      cy.defaultWaits();

      cy.findByRole('checkbox', { name: 'Normal checkbox (valgfritt)' }).check();
      cy.findByRole('checkbox', { name: 'Required checkbox' }).check();
      cy.findByRole('checkbox', { name: 'Checkbox description (valgfritt)' }).check();

      cy.updateMellomlagring((req) => {
        const {
          submission: { data },
        } = req.body;

        expect(data.normalCheckbox).to.equal(true);
        expect(data.requiredCheckbox).to.equal(true);
        expect(data.readOnlyCheckboxChecked).to.equal(true);
        expect(data.checkboxDescription).to.equal(true);
        expect(data.readOnlyCheckbox).to.equal(false);
      });

      cy.clickSaveAndContinue();
      cy.wait('@updateMellomlagring');
    });

    // Playwright: packages/fyllut/playwright/e2e/checkbox/checkbox.spec.ts | Checkbox > Form > hydrates saved checkbox states from a digital draft and sends updated booleans on save
    it('should load mellomlagring', () => {
      cy.mocksUseRouteVariant('get-soknad:success-checkbox');

      cy.defaultIntercepts();
      cy.visit('/fyllut/checkboxtest/checkboxPage?sub=digital&innsendingsId=1fa18260-cabd-437c-bd2a-9de16ac6f0e0');
      cy.defaultWaits();

      cy.findByRole('checkbox', { name: 'Normal checkbox (valgfritt)' }).should('be.checked');
      cy.findByRole('checkbox', { name: 'Required checkbox' }).should('be.checked');
      cy.findByRole('checkbox', { name: 'ReadOnly checkbox checked' }).should('be.checked');
      cy.findByRole('checkbox', { name: 'Checkbox description (valgfritt)' }).should('be.checked');

      cy.findByRole('checkbox', { name: 'ReadOnly checkbox' }).should('not.be.checked');
    });
  });
});
