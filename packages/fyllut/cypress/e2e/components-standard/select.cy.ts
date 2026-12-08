describe('Select', () => {
  beforeEach(() => {
    cy.defaultIntercepts();
  });

  describe('Display', () => {
    beforeEach(() => {
      cy.visit('/fyllut/select/visning?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/select/select.spec.ts | Select > Display > supports combobox filtering, description, default values, and non-editable read-only select
    it('should be visible and interactable', () => {
      const label = 'Velg alternativ';
      cy.findByRole('combobox', { name: label }).should('exist');
      cy.findByRole('combobox', { name: label }).shouldBeVisible();
      cy.findByRole('combobox', { name: label }).should('be.enabled');
    });

    // Playwright: packages/fyllut/playwright/e2e/select/select.spec.ts | Select > Display > supports combobox filtering, description, default values, and non-editable read-only select
    it('should be able to select an option', () => {
      const label = 'Velg alternativ';
      cy.findByRole('combobox', { name: label }).type('Alternativ 1{downArrow}{enter}');
      cy.withinComponent(label, () => {
        cy.assertCombobox('Alternativ 1');
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/select/select.spec.ts | Select > Display > supports combobox filtering, description, default values, and non-editable read-only select
    it('should have description', () => {
      const label = 'Velg alternativ med beskrivelse';
      cy.withinComponent(label, () => {
        cy.contains('Dette er en beskrivelse').should('exist');
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/select/select.spec.ts | Select > Display > supports combobox filtering, description, default values, and non-editable read-only select
    it('keeps a read-only select focusable without allowing changes', () => {
      cy.findByRole('combobox', { name: /Låst alternativ/ })
        .should('not.be.disabled')
        .and('have.value', 'alt1')
        .focus();
      cy.findByRole('combobox', { name: /Låst alternativ/ }).should('have.focus');
      cy.findByRole('combobox', { name: /Låst alternativ/ }).trigger('keydown', {
        key: 'ArrowDown',
        code: 'ArrowDown',
      });
      cy.findByRole('combobox', { name: /Låst alternativ/ }).should('have.value', 'alt1');
      cy.findByRole('combobox', { name: /Låst alternativ/ }).select('alt2');
      cy.findByRole('combobox', { name: /Låst alternativ/ }).should('have.value', 'alt1');
    });
  });

  describe('Validation', () => {
    beforeEach(() => {
      cy.visit('/fyllut/select/validering?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/select/select.spec.ts | Select > Validation > requires only the required select and moves focus from the error link
    it('should validate with required', () => {
      const label = 'Alternativ påkrevd';
      cy.clickNextStep();
      cy.findAllByErrorMessageRequired(label).should('have.length', 2);
      cy.clickErrorMessageRequired(label);
      cy.findByRole('combobox', { name: label }).type('{downArrow}{enter}');
      cy.findAllByErrorMessageRequired(label).should('have.length', 0);
    });

    // Playwright: packages/fyllut/playwright/e2e/select/select.spec.ts | Select > Validation > requires only the required select and moves focus from the error link
    it('should not be required', () => {
      const label = 'Alternativ ikke påkrevd';
      cy.clickNextStep();
      cy.findAllByErrorMessageRequired(label).should('have.length', 0);
    });
  });

  describe('Form', () => {
    beforeEach(() => {
      cy.visit('/fyllut/select?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/select/select.spec.ts | Select > Form > fills out the form, shows selected options in the summary, and downloads submitted values
    it('should test filling out a full form', () => {
      cy.clickIntroPageConfirmation();
      cy.clickNextStep();

      cy.findByRole('heading', { name: 'Visning' }).should('exist');
      cy.findByRole('combobox', { name: 'Velg alternativ' }).type('Alternativ 1{downArrow}{enter}');
      cy.findByRole('combobox', { name: 'Velg alternativ med beskrivelse' }).type('Alternativ 1{downArrow}{enter}');
      cy.clickNextStep();

      cy.findByRole('heading', { name: 'Validering' }).should('exist');
      cy.findByRole('combobox', { name: 'Alternativ påkrevd' }).type('Alternativ 1{downArrow}{enter}');
      // Skip 'Alternativ ikke påkrevd' (optional)
      cy.clickNextStep();

      cy.findByRole('heading', { name: 'Oppsummering' }).should('exist');
      cy.withinSummaryGroup('Visning', () => {
        cy.get('dt').eq(0).should('contain.text', 'Velg alternativ');
        cy.get('dd').eq(0).should('contain.text', 'Alternativ 1');
        cy.get('dt').eq(1).should('contain.text', 'Velg alternativ med beskrivelse');
        cy.get('dd').eq(1).should('contain.text', 'Alternativ 1');
      });
      cy.withinSummaryGroup('Validering', () => {
        cy.get('dt').eq(0).should('contain.text', 'Alternativ påkrevd');
        cy.get('dd').eq(0).should('contain.text', 'Alternativ 1');
      });

      cy.clickDownloadInstructions();
      cy.testDownloadPdf();
    });
  });

  describe('Translation', () => {
    beforeEach(() => {
      cy.visit('/fyllut/select/visning?sub=paper&lang=en');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/select/select.spec.ts | Select > Translation > translates labels, descriptions, and options
    it('should have english label and description', () => {
      cy.findByRole('combobox', { name: 'Velg alternativ (en)' }).should('exist');
      cy.withinComponent('Velg alternativ med beskrivelse (en)', () => {
        cy.contains('Dette er en beskrivelse (en)').should('exist');
      });
    });
  });
});
