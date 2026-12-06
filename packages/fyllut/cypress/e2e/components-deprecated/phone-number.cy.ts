describe('Phone number with area code', () => {
  describe('Telefonnummer med landskode', () => {
    const areaCodeLabel = 'Landskode';

    beforeEach(() => {
      cy.defaultIntercepts();
      cy.visit('/fyllut/phonenumberareacode/skjema?sub=digital');
      cy.defaultWaits();
      cy.wait('@getAreaCodes');
    });

    const fillForm = (phoneNumber: string, areaCode?: string | RegExp) => {
      if (areaCode) {
        cy.withinComponent('Telefonnummer med landskode', () => {
          cy.findByRole('combobox', { name: areaCodeLabel }).select(
            typeof areaCode === 'string' ? areaCode : areaCode.source,
          );
          cy.findByRole('textbox').clear();
          cy.findByRole('textbox').type(phoneNumber);
        });
      } else {
        cy.findByRole('textbox', { name: 'Telefonnummer' }).clear();
        cy.findByRole('textbox', { name: 'Telefonnummer' }).type(phoneNumber);
      }
    };

    // Playwright: packages/fyllut/playwright/e2e/phone-number/phone-number.spec.ts | PhoneNumber > Validation > validates required, digits-only, and 8-digit Norwegian phone number with accessible error link
    it('triggers errors', () => {
      cy.clickSaveAndContinue();

      cy.get('[data-cy=error-summary]')
        .should('exist')
        .within(() => {
          cy.findByRole('link', { name: 'Du må fylle ut: Telefonnummer' }).should('exist');
        });
      fillForm('sdfd', '+47');
      fillForm('sdfd2');
      cy.get('[data-cy=error-summary]')
        .should('exist')
        .within(() => {
          cy.findByRole('link', { name: 'Telefonnummer kan bare inneholde tall' }).should('exist');
        });

      fillForm('888', '+47');

      cy.get('[data-cy=error-summary]')
        .should('exist')
        .within(() => {
          cy.findByRole('link', { name: 'Telefonnummer med landskode må ha 8 siffer' }).should('exist');
        });
      cy.get('[data-cy=error-summary]')
        .should('exist')
        .within(() => {
          cy.findByRole('link', { name: 'Du må fylle ut: Telefonnummer ikke påkrevd' }).should('not.exist');
        });
    });

    // Playwright: packages/fyllut/playwright/e2e/phone-number/phone-number.spec.ts | PhoneNumber > Form > formats +47 area code with spacing on direct jump to summary
    it('should format phone number when area code is +47 and phone numer length is 8', () => {
      fillForm('12345678', '+47');
      cy.findByRole('combobox', { name: areaCodeLabel }).should('have.value', '+47');
      fillForm('12345678');
      cy.clickShowAllSteps();
      cy.findByRole('link', { name: 'Oppsummering' }).click();

      cy.findByText('+47 12 34 56 78').should('exist');
      cy.findByText('12345678').should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/phone-number/phone-number.spec.ts | PhoneNumber > Form > formats +47 numbers, keeps non-Norwegian numbers unformatted, omits untouched optional field, and downloads values
    it('should not format phone number when area code is +48 and phone number length is 8', () => {
      fillForm('12345678', '+48');
      cy.findByRole('combobox', { name: areaCodeLabel }).should('have.value', '+48');
      fillForm('12345678');
      cy.clickShowAllSteps();
      cy.findByRole('link', { name: 'Oppsummering' }).click();

      cy.findByText('+48 12345678').should('exist');
      cy.findByText('12345678').should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/phone-number/phone-number.spec.ts | PhoneNumber > Display > renders phone number labels inside and outside a datagrid
    it('displays phone number label inside datagrid', () => {
      cy.clickShowAllSteps();
      cy.findByRole('link', { name: 'Telefonnummer og datagrid' }).click();
      cy.findByText('Telefonnummer utenfor datagrid (valgfritt)').should('exist');
      cy.findByRole('button', { name: 'Legg til' }).click();
      cy.findAllByText('Telefonnummer inni datagrid (valgfritt)').should('have.length', 2);
    });
  });

  describe('Telefonnummer uten landskode', () => {
    beforeEach(() => {
      cy.defaultIntercepts();
      cy.visit('/fyllut/phonenumberareacode/valideringAvSkjultTelefonnummer?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/phone-number/phone-number.spec.ts | PhoneNumber > Validation > removes validation error when conditional phone number is hidden
    it('removes error when input is hidden', () => {
      cy.clickNextStep();

      cy.get('[data-cy=error-summary]')
        .should('exist')
        .within(() => {
          cy.findAllByRole('link', { name: /^Du må fylle ut: .*/ }).should('have.length', 1);
        });
      cy.findByRole('checkbox', { name: /Har ikke telefonnummer/ }).check();
      cy.get('[data-cy=error-summary]').should('not.exist');
    });
  });
});
