// Note: beforeDateInputKey (fra-til-dato, date constraint relative to another field) and
// customValidation require more complex setup and are not tested here.

describe('DatePicker', () => {
  beforeEach(() => {
    const today = new Date('2025-01-15');
    cy.clock(today, ['Date']);
    cy.defaultIntercepts();
  });

  // Playwright: dropped (visual detail: checks the input width)
  it('should preserve the natural date width despite legacy input--xxl sizing', () => {
    cy.visit('/fyllut/components/datoogtid?sub=paper');
    cy.defaultWaits();

    cy.findByRole('textbox', { name: /Klokkeslett/ }).should(($time) => {
      expect($time[0].getBoundingClientRect().width).to.be.closeTo(420, 1);
    });
    cy.findByRole('textbox', { name: /Dato \(dd\.mm/ }).should(($date) => {
      const width = $date[0].getBoundingClientRect().width;
      expect(width).to.be.greaterThan(0);
      expect(width).to.be.lessThan(420);
    });
  });

  describe('Display', () => {
    beforeEach(() => {
      cy.visit('/fyllut/datepicker/visning?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: dropped (duplicate: packages/fyllut/playwright/e2e/components/date-picker/date-picker.spec.ts | DatePicker > Validation > requires only the required date and moves focus from the error link)
    it('should be visible and interactable', () => {
      const label = 'Dato (dd.mm.åååå)';
      cy.findByLabelText(label).should('exist');
      cy.findByLabelText(label).shouldBeVisible();
      cy.findByLabelText(label).should('be.enabled');
      cy.findByLabelText(label).should('not.have.attr', 'readonly');
    });

    // Playwright: dropped (duplicate: packages/fyllut/playwright/e2e/components/date-picker/date-picker.spec.ts | DatePicker > Validation > requires only the required date and moves focus from the error link)
    it('should accept a valid date', () => {
      const label = 'Dato (dd.mm.åååå)';
      cy.findByLabelText(label).type('15.01.2025');
      cy.findByLabelText(label).should('have.value', '15.01.2025');
    });

    // Playwright: packages/fyllut/playwright/e2e/components/date-picker/date-picker.spec.ts | DatePicker > Display > shows the description and the additional description
    it('should have description', () => {
      cy.withinComponent('Dato med beskrivelse', () => {
        cy.contains('Velg ønsket dato').should('be.visible');
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/components/date-picker/date-picker.spec.ts | DatePicker > Display > shows the description and the additional description
    it('should have additionalDescription', () => {
      cy.withinComponent('Dato med tilleggsbeskrivelse', () => {
        cy.contains('Mer informasjon').should('exist');
        cy.contains('Utvidet informasjon om dato').should('not.be.visible');
        cy.findByRole('button', { name: 'Mer informasjon' }).click();
        cy.contains('Utvidet informasjon om dato').should('be.visible');
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/components/date-picker/date-picker.spec.ts | DatePicker > Display > opens on the latest allowed month with month and year dropdowns and six weeks
    it('should open on the latest allowed month with month and year dropdowns and six weeks', () => {
      cy.withinComponent('Dato mellom 01.01.2020 og 30.06.2024', () => {
        cy.findByRole('button', { name: 'Åpne datovelger' }).click();
      });
      cy.findByRole('dialog').within(() => {
        cy.findByRole('combobox', { name: 'Måned' }).find('option:selected').should('have.text', 'juni');
        cy.findByRole('combobox', { name: 'År' }).find('option:selected').should('have.text', '2024');
        cy.findByRole('grid').find('tbody').findAllByRole('row').should('have.length', 6);
      });
    });
  });

  describe('Validation', () => {
    beforeEach(() => {
      cy.visit('/fyllut/datepicker/validering?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/components/date-picker/date-picker.spec.ts | DatePicker > Validation > requires only the required date and moves focus from the error link
    it('should validate required', () => {
      const label = 'Dato påkrevd';
      cy.clickNextStep();
      cy.findAllByErrorMessageRequired(label).should('have.length', 2);
      cy.clickErrorMessageRequired(label);
      cy.focused().type('15.01.2025');
      cy.clickNextStep();
      cy.findAllByErrorMessageRequired(label).should('have.length', 0);
    });

    // Playwright: packages/fyllut/playwright/e2e/components/date-picker/date-picker.spec.ts | DatePicker > Validation > requires only the required date and moves focus from the error link
    it('should not be required', () => {
      const label = 'Dato ikke påkrevd';
      cy.clickNextStep();
      cy.findAllByErrorMessageRequired(label).should('have.length', 0);
    });

    // Playwright: packages/fyllut/playwright/e2e/components/date-picker/date-picker.spec.ts | DatePicker > Validation > rejects dates outside the earliest and latest allowed date
    it('should validate specificEarliestAllowedDate', () => {
      const label = 'Dato fra og med 10.01.2025';
      const errorMessage = 'Datoen kan ikke være tidligere enn 10.01.2025';
      cy.findByLabelText(label).type('05.01.2025');
      cy.clickNextStep();
      cy.findAllByText(errorMessage).should('have.length', 2);
      cy.findByLabelText(label).type('{selectAll}10.01.2025');
      cy.clickNextStep();
      cy.findAllByText(errorMessage).should('have.length', 0);
    });

    // Playwright: packages/fyllut/playwright/e2e/components/date-picker/date-picker.spec.ts | DatePicker > Validation > rejects dates outside the earliest and latest allowed date
    it('should validate specificLatestAllowedDate', () => {
      const label = 'Dato til og med 20.01.2025';
      const errorMessage = 'Datoen kan ikke være senere enn 20.01.2025';
      cy.findByLabelText(label).type('25.01.2025');
      cy.clickNextStep();
      cy.findAllByText(errorMessage).should('have.length', 2);
      cy.findByLabelText(label).type('{selectAll}15.01.2025');
      cy.clickNextStep();
      cy.findAllByText(errorMessage).should('have.length', 0);
    });
  });

  describe('Translation', () => {
    beforeEach(() => {
      cy.visit('/fyllut/datepicker/visning?sub=paper&lang=en');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/components/date-picker/date-picker.spec.ts | DatePicker > Translation > translates the label and the description
    it('should translate label', () => {
      cy.findByLabelText('Dato (dd.mm.åååå) (en)').should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/components/date-picker/date-picker.spec.ts | DatePicker > Translation > translates the label and the description
    it('should translate description', () => {
      cy.withinComponent('Dato med beskrivelse (en)', () => {
        cy.contains('Velg ønsket dato (en)').should('be.visible');
      });
    });
  });
});
