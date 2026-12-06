describe('Currency', () => {
  beforeEach(() => {
    cy.defaultIntercepts();
  });

  describe('Display', () => {
    beforeEach(() => {
      cy.visit('/fyllut/currency/visning?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/currency/currency.spec.ts | Currency > Display > defaults to decimal inputmode, supports numeric inputType, and shows descriptions
    it('should be visible and interactable', () => {
      cy.findByRole('textbox', { name: 'Beløp' }).should('exist');
      cy.findByLabelText('Beløp').shouldBeVisible();
      cy.findByLabelText('Beløp').should('be.enabled');
      cy.findByLabelText('Beløp').should('not.have.attr', 'readonly');
    });

    // Playwright: packages/fyllut/playwright/e2e/currency/currency.spec.ts | Currency > Display > defaults to decimal inputmode, supports numeric inputType, and shows descriptions
    it('should default to decimal inputmode', () => {
      cy.findByLabelText('Beløp').should('have.attr', 'inputmode', 'decimal');
    });

    // Playwright: packages/fyllut/playwright/e2e/currency/currency.spec.ts | Currency > Display > defaults to decimal inputmode, supports numeric inputType, and shows descriptions
    it('should have description and additional description', () => {
      const label = 'Beløp med beskrivelse';
      const additionalDescription = 'Dette er utvidet beskrivelse';
      cy.withinComponent(label, () => {
        cy.contains('Dette er en beskrivelse').should('exist');
        cy.contains(additionalDescription).should('not.be.visible');
        cy.findByRole('button', { name: 'mer' }).click();
        cy.contains(additionalDescription).shouldBeVisible();
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/currency/currency.spec.ts | Currency > Display > defaults to decimal inputmode, supports numeric inputType, and shows descriptions
    it('should support numeric inputType for integer fields', () => {
      cy.findByLabelText('Heltall').should('have.attr', 'inputmode', 'numeric');
    });
  });

  describe('Data', () => {
    beforeEach(() => {
      cy.visit('/fyllut/currency/data?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/currency/currency.spec.ts | Currency > Data > calculates a read-only sum from two currency fields
    it('should calculate value', () => {
      cy.findByLabelText('Kalkulert sum').should('have.value', '');
      cy.findByRole('textbox', { name: 'Beløp A' }).type('100');
      cy.findByRole('textbox', { name: 'Beløp B' }).type('50');
      cy.findByLabelText('Kalkulert sum').should('have.value', '150,00');
      cy.findByLabelText('Kalkulert sum').should('have.attr', 'readonly');
    });
  });

  describe('Validation', () => {
    beforeEach(() => {
      cy.visit('/fyllut/currency/validering?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/currency/currency.spec.ts | Currency > Validation > requires only the required currency field and moves focus from the error link
    it('should validate with required', () => {
      const label = 'Beløp påkrevd';
      cy.clickNextStep();
      cy.findAllByErrorMessageRequired(label).should('have.length', 2);
      cy.clickErrorMessageRequired(label);
      cy.findByLabelText(label).should('have.focus');
      cy.focused().type('100');
      cy.findAllByErrorMessageRequired(label).should('have.length', 0);
    });

    // Playwright: packages/fyllut/playwright/e2e/currency/currency.spec.ts | Currency > Validation > requires only the required currency field and moves focus from the error link
    it('should not be required', () => {
      const label = 'Beløp ikke påkrevd';
      cy.clickNextStep();
      cy.findByLabelOptional(label).should('exist');
      cy.findAllByErrorMessageRequired(label).should('have.length', 0);
    });

    // Playwright: packages/fyllut/playwright/e2e/currency/currency.spec.ts | Currency > Validation > rejects non-numeric decimal input and moves focus from the error link
    it('should validate that decimal field rejects invalid input', () => {
      const label = 'Beløp påkrevd';
      const errorMessage = 'Oppgi et tall med maksimalt to desimaler.';
      cy.findByLabelText(label).type('abc');
      cy.clickNextStep();
      cy.findAllByText(errorMessage).should('have.length', 2);
      cy.findByRole('link', { name: errorMessage }).click();
      cy.findByLabelText(label).should('have.focus');
      cy.focused().clear();
      cy.focused().type('100');
      cy.findAllByText(errorMessage).should('have.length', 0);
    });
  });

  describe('Translation', () => {
    beforeEach(() => {
      cy.visit('/fyllut/currency/visning?sub=paper&lang=en');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/currency/currency.spec.ts | Currency > Translation > translates label, description, and extended description
    it('should have english label and descriptions', () => {
      cy.withinComponent('Beløp med beskrivelse (en)', () => {
        cy.contains('Dette er en beskrivelse (en)').should('exist');
        cy.findByRole('button', { name: 'mer (en)' }).click();
        cy.contains('Dette er utvidet beskrivelse (en)').shouldBeVisible();
      });
    });
  });
});
