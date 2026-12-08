import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';

describe('Identity', () => {
  beforeEach(() => {
    cy.defaultIntercepts();
  });

  describe('Default label', () => {
    beforeEach(() => {
      cy.visit('/fyllut/identity/standard?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/identity/identity.spec.ts | Identity > Default label > switches between identity number and birthdate, clearing the identity number when changed to Nei
    it('should render the default radio question', () => {
      cy.findByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller d-nummer?' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/identity/identity.spec.ts | Identity > Default label > switches between identity number and birthdate, clearing the identity number when changed to Nei
    it('should show Ja and Nei options', () => {
      cy.findByLabelText('Ja').should('exist');
      cy.findByLabelText('Nei').should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/identity/identity.spec.ts | Identity > Default label > switches between identity number and birthdate, clearing the identity number when changed to Nei
    it('should show identity number field when Ja is selected', () => {
      cy.findByLabelText('Ja').check();
      cy.findByRole('textbox', { name: 'Fødselsnummer eller d-nummer' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/identity/identity.spec.ts | Identity > Default label > switches between identity number and birthdate, clearing the identity number when changed to Nei
    it('should show birthdate field when Nei is selected', () => {
      cy.findByLabelText('Nei').check();
      cy.findByRole('textbox', { name: 'Fødselsdato (dd.mm.åååå)' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/identity/identity.spec.ts | Identity > Default label > switches between identity number and birthdate, clearing the identity number when changed to Nei
    it('should not keep the identity number when the answer is changed to Nei', () => {
      cy.findByLabelText('Ja').check();
      cy.findByRole('textbox', { name: 'Fødselsnummer eller d-nummer' }).type('20905995783');
      cy.findByLabelText('Nei').check();
      cy.findByRole('textbox', { name: 'Fødselsdato (dd.mm.åååå)' }).type('01.01.1990');
      cy.findByRole('textbox', { name: 'Fødselsdato (dd.mm.åååå)' }).blur();

      cy.clickShowAllSteps();
      cy.findByRole('link', { name: TEXTS.statiske.summaryPage.title }).click();
      cy.withinSummaryGroup('Standard', () => {
        cy.get('dt').should('have.length', 1).and('contain.text', TEXTS.statiske.identity.yourBirthdate);
        cy.get('dd').should('have.length', 1).and('contain.text', '01.01.1990');
      });
    });
  });

  describe('Custom label (customLabels.doYouHaveIdentityNumber)', () => {
    beforeEach(() => {
      cy.visit('/fyllut/identity/tilpassetledetekst?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/identity/identity.spec.ts | Identity > Custom label > renders custom question label and uses it in required error text
    it('should render the custom radio question label', () => {
      cy.findByRole('radiogroup', { name: 'Har du et gyldig identitetsdokument?' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/identity/identity.spec.ts | Identity > Custom label > renders custom question label and uses it in required error text
    it('should show Ja and Nei options', () => {
      cy.findByLabelText('Ja').should('exist');
      cy.findByLabelText('Nei').should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/identity/identity.spec.ts | Identity > Custom label > renders custom question label and uses it in required error text
    it('should use the custom question in required-error text', () => {
      cy.clickNextStep();
      cy.findByRole('link', { name: 'Du må fylle ut: Har du et gyldig identitetsdokument?' }).should('exist');
    });
  });

  describe('Translation', () => {
    beforeEach(() => {
      cy.visit('/fyllut/identity/tilpassetledetekst?sub=paper&lang=en');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/identity/identity.spec.ts | Identity > Translation > translates custom radio question label
    it('should translate the custom radio question label', () => {
      cy.findByRole('radiogroup', { name: 'Har du et gyldig identitetsdokument? (en)' }).should('exist');
    });
  });
});
