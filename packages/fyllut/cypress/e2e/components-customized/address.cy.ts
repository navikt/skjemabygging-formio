describe('Address', () => {
  beforeEach(() => {
    cy.defaultIntercepts();
  });

  describe('Norwegian address (NORWEGIAN_ADDRESS)', () => {
    beforeEach(() => {
      cy.visit('/fyllut/adresse/norskadresse?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/address/address.spec.ts | Address > renders and accepts input for Norwegian street address
    it('should render C/O field', () => {
      cy.findByRole('textbox', { name: /C\/O/ }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/address/address.spec.ts | Address > renders and accepts input for Norwegian street address
    it('should render Vegadresse field', () => {
      cy.findByRole('textbox', { name: 'Vegadresse' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/address/address.spec.ts | Address > renders and accepts input for Norwegian street address
    it('should render Postnummer field', () => {
      cy.findByRole('textbox', { name: 'Postnummer' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/address/address.spec.ts | Address > renders and accepts input for Norwegian street address
    it('should render Poststed field', () => {
      cy.findByRole('textbox', { name: 'Poststed' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/address/address.spec.ts | Address > renders and accepts input for Norwegian street address
    it('should allow filling in address fields', () => {
      cy.findByRole('textbox', { name: 'Vegadresse' }).type('Testgata 1');
      cy.findByRole('textbox', { name: 'Postnummer' }).type('0001');
      cy.findByRole('textbox', { name: 'Poststed' }).type('Oslo');
      cy.findByRole('textbox', { name: 'Vegadresse' }).should('have.value', 'Testgata 1');
      cy.findByRole('textbox', { name: 'Postnummer' }).should('have.value', '0001');
      cy.findByRole('textbox', { name: 'Poststed' }).should('have.value', 'Oslo');
    });
  });

  describe('Post office box (POST_OFFICE_BOX)', () => {
    beforeEach(() => {
      cy.visit('/fyllut/adresse/postboksadresse?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/address/address.spec.ts | Address > renders fields for post office box address
    it('should render C/O field', () => {
      cy.findByRole('textbox', { name: /C\/O/ }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/address/address.spec.ts | Address > renders fields for post office box address
    it('should render Postboks field', () => {
      cy.findByRole('textbox', { name: 'Postboks' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/address/address.spec.ts | Address > renders fields for post office box address
    it('should render Postnummer field', () => {
      cy.findByRole('textbox', { name: 'Postnummer' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/address/address.spec.ts | Address > renders fields for post office box address
    it('should render Poststed field', () => {
      cy.findByRole('textbox', { name: 'Poststed' }).should('exist');
    });
  });

  describe('Foreign address (FOREIGN_ADDRESS)', () => {
    beforeEach(() => {
      cy.visit('/fyllut/adresse/utenlandskadresse?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/address/address.spec.ts | Address > renders fields for foreign address
    it('should render C/O field', () => {
      cy.findByRole('textbox', { name: /C\/O/ }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/address/address.spec.ts | Address > renders fields for foreign address
    it('should render street address long field', () => {
      cy.findByRole('textbox', { name: 'Vegnavn og husnummer, eller postboks' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/address/address.spec.ts | Address > renders fields for foreign address
    it('should render Land combobox', () => {
      cy.findByRole('combobox', { name: 'Land' }).should('exist');
    });
  });

  describe('Address type choice (prefillKey in paper mode)', () => {
    beforeEach(() => {
      cy.visit('/fyllut/adresse/adressevalg?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/address/address.spec.ts | Address > switches between Norwegian and foreign address fields via prefillKey choice in paper mode
    it('should render custom livesInNorway radio label', () => {
      cy.findByRole('radiogroup', { name: 'Bor du i Norge?' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/address/address.spec.ts | Address > switches between Norwegian and foreign address fields via prefillKey choice in paper mode
    it('should show contact address type question when Ja is selected', () => {
      cy.findByRole('radiogroup', { name: 'Bor du i Norge?' }).within(() => {
        cy.findByLabelText('Ja').check();
      });
      cy.findByRole('radiogroup', { name: 'Er kontaktadressen en vegadresse eller postboksadresse?' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/address/address.spec.ts | Address > switches between Norwegian and foreign address fields via prefillKey choice in paper mode
    it('should show Norwegian address fields when Vegadresse is selected', () => {
      cy.findByRole('radiogroup', { name: 'Bor du i Norge?' }).within(() => {
        cy.findByLabelText('Ja').check();
      });
      cy.findByRole('radiogroup', { name: 'Er kontaktadressen en vegadresse eller postboksadresse?' }).within(() => {
        cy.findByLabelText('Vegadresse').check();
      });
      cy.findByRole('textbox', { name: 'Vegadresse' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/address/address.spec.ts | Address > switches between Norwegian and foreign address fields via prefillKey choice in paper mode
    it('should show foreign address fields when Nei is selected', () => {
      cy.findByRole('radiogroup', { name: 'Bor du i Norge?' }).within(() => {
        cy.findByLabelText('Nei').check();
      });
      cy.findByRole('combobox', { name: 'Land' }).should('exist');
    });
  });

  describe('Address type wizard without prefill', () => {
    // Playwright: packages/fyllut/playwright/e2e/address/address.spec.ts | Address > Address type wizard without prefill > shows wizard when addressTypeWizard is user
    it('should show wizard when addressTypeWizard is user', () => {
      cy.visit('/fyllut/adresse/utenprefillwizarduser?sub=paper');
      cy.defaultWaits();

      cy.findByRole('radiogroup', { name: /Bor du i Norge/ }).should('exist');
      cy.findByRole('textbox', { name: 'Vegadresse' }).should('not.exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/address/address.spec.ts | Address > Address type wizard without prefill > requires addressType when addressTypeWizard is predefined
    it('should require addressType to show address fields when addressTypeWizard is predefined', () => {
      cy.visit('/fyllut/adresse/utenprefillpredefinedutentype?sub=paper');
      cy.defaultWaits();

      cy.findByRole('radiogroup', { name: 'Bor du i Norge?' }).should('not.exist');
      cy.findByRole('textbox', { name: 'Vegadresse' }).should('not.exist');

      cy.visit('/fyllut/adresse/utenprefillpredefinednorsk?sub=paper');
      cy.defaultWaits();

      cy.findByRole('textbox', { name: 'Vegadresse' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/address/address.spec.ts | Address > Address type wizard without prefill > requires addressType when addressTypeWizard is undefined
    it('should require addressType to show address fields when addressTypeWizard is undefined', () => {
      cy.visit('/fyllut/adresse/utenprefillundefinedutentype?sub=paper');
      cy.defaultWaits();

      cy.findByRole('radiogroup', { name: 'Bor du i Norge?' }).should('not.exist');
      cy.findByRole('textbox', { name: 'Vegadresse' }).should('not.exist');

      cy.visit('/fyllut/adresse/utenprefillundefinednorsk?sub=paper');
      cy.defaultWaits();

      cy.findByRole('textbox', { name: 'Vegadresse' }).should('exist');
    });
  });
});
