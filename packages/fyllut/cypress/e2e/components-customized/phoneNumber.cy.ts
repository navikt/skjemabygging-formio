import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';

// Note: PhoneNumber does not render description (form.ts lists it, but renderReact does not pass it to NavPhoneNumber).
// Note: minLength, maxLength and customValidation from form.ts have no effect — checkComponentValidity is overridden
//       without calling super, so only built-in validation (required and phone number length) runs.

describe('PhoneNumber', () => {
  beforeEach(() => {
    cy.defaultIntercepts();
  });

  describe('Display', () => {
    beforeEach(() => {
      cy.visit('/fyllut/phonenumber/visning?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/phone-number/phone-number.spec.ts | PhoneNumber > Display > renders plain phone input and area code selector, preserving selection across steps
    it('should be visible and interactable', () => {
      cy.contains('label', 'Telefonnummer').closest('[data-form-component]').find('input[type="tel"]').should('exist');
      cy.contains('label', 'Telefonnummer')
        .closest('[data-form-component]')
        .find('input[type="tel"]')
        .shouldBeVisible();
      cy.contains('label', 'Telefonnummer')
        .closest('[data-form-component]')
        .find('input[type="tel"]')
        .should('be.enabled');
    });

    // Playwright: packages/fyllut/playwright/e2e/phone-number/phone-number.spec.ts | PhoneNumber > Display > renders plain phone input and area code selector, preserving selection across steps
    it('should show area code selector', () => {
      cy.contains('label', 'Telefonnummer med landkode')
        .closest('[data-form-component]')
        .within(() => {
          cy.findByRole('combobox', { name: 'Landskode' }).should('exist');
          cy.findByRole('combobox', { name: 'Landskode' }).shouldBeVisible();
          cy.findByRole('combobox', { name: 'Landskode' })
            .should('have.prop', 'tagName', 'SELECT')
            .should('have.value', '+47');
          cy.findByRole('option', { name: '+47 Norge' }).should('exist');
          cy.findByRole('combobox', { name: 'Landskode' }).select('+46');
          cy.findByRole('combobox', { name: 'Landskode' }).should('have.value', '+46');
        });
    });

    // Playwright: packages/fyllut/playwright/e2e/phone-number/phone-number.spec.ts | PhoneNumber > Display > renders plain phone input and area code selector, preserving selection across steps
    it('should preserve the selected country code while entering a number and navigating', () => {
      cy.findByRole('textbox', { name: /^Telefonnummer$/ }).type('12345678');
      cy.findByRole('combobox', { name: 'Landskode' }).select('+46');
      cy.findByRole('textbox', { name: 'Telefonnummer med landkode' }).type('12345678');
      cy.findByRole('combobox', { name: 'Landskode' }).should('have.value', '+46');

      cy.clickNextStep();
      cy.findByRole('heading', { name: 'Validering' }).should('exist');
      cy.clickPreviousStep();

      cy.findByRole('heading', { name: 'Visning' }).should('exist');
      cy.findByRole('combobox', { name: 'Landskode' }).should('have.value', '+46');
      cy.findByRole('textbox', { name: 'Telefonnummer med landkode' }).should('have.value', '12345678');
    });

    // Playwright: dropped (visual layout geometry check)
    it('should keep country code and phone number on one line on a narrow screen', () => {
      cy.viewport(320, 800);
      cy.contains('label', 'Telefonnummer med landkode')
        .closest('[data-form-component]')
        .within(() => {
          cy.findByRole('combobox', { name: 'Landskode' }).then(($select) => {
            cy.get('input[type="tel"]').should(($input) => {
              const selectRect = $select[0].getBoundingClientRect();
              const inputRect = $input[0].getBoundingClientRect();

              expect(inputRect.top).to.be.closeTo(selectRect.top, 1);
              expect(inputRect.left).to.be.greaterThan(selectRect.right);
              expect(inputRect.right).to.be.at.most(320);
            });
          });

          // Playwright: dropped (visual layout geometry check)
          it('should keep the phone input width when adding a country code selector', () => {
            cy.get('input[type="tel"]')
              .first()
              .then(($plainInput) => {
                const plainWidth = $plainInput[0].getBoundingClientRect().width;

                cy.get('input[type="tel"]')
                  .eq(1)
                  .should(($input) => {
                    expect($input[0].getBoundingClientRect().width).to.be.closeTo(plainWidth, 1);
                  });
              });
          });
        });
    });
  });

  describe('Validation', () => {
    beforeEach(() => {
      cy.visit('/fyllut/phonenumber/validering?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/phone-number/phone-number.spec.ts | PhoneNumber > Validation > validates required, digits-only, and 8-digit Norwegian phone number with accessible error link
    it('should validate with required', () => {
      const label = 'Telefonnummer påkrevd';
      cy.clickNextStep();
      cy.findAllByErrorMessageRequired(label).should('have.length', 2);
      cy.clickErrorMessageRequired(label);
      cy.contains('label', label).closest('[data-form-component]').find('input[type="tel"]').should('have.focus');
      cy.focused().type('12345678');
      cy.findAllByErrorMessageRequired(label).should('have.length', 0);
    });

    // Playwright: packages/fyllut/playwright/e2e/phone-number/phone-number.spec.ts | PhoneNumber > Validation > validates required, digits-only, and 8-digit Norwegian phone number with accessible error link
    it('should not be required', () => {
      const label = 'Telefonnummer ikke påkrevd';
      cy.clickNextStep();
      cy.contains('label', label).closest('[data-form-component]').find('input[type="tel"]').should('exist');
      cy.findAllByErrorMessageRequired(label).should('have.length', 0);
    });

    // Playwright: packages/fyllut/playwright/e2e/phone-number/phone-number.spec.ts | PhoneNumber > Validation > validates required, digits-only, and 8-digit Norwegian phone number with accessible error link
    it('should validate phone number length when area code is selected', () => {
      const label = 'Telefonnummer landkode påkrevd';
      const errorMessage = `${label} må ha 8 siffer`;
      cy.contains('label', label).closest('[data-form-component]').find('input[type="tel"]').type('1234');
      cy.clickNextStep();
      cy.findAllByText(errorMessage).should('have.length', 2);
      cy.contains('label', label)
        .closest('[data-form-component]')
        .within(() => {
          cy.findByText(errorMessage).should(($error) => {
            const selectRect = $error.closest('[data-form-component]').find('select')[0].getBoundingClientRect();
            const errorRect = $error[0].getBoundingClientRect();
            const inputRect = $error
              .closest('[data-form-component]')
              .find('input[type="tel"]')[0]
              .getBoundingClientRect();

            expect(errorRect.left).to.be.closeTo(selectRect.left, 1);
            expect(errorRect.top).to.be.greaterThan(inputRect.bottom);
            expect(errorRect.right).to.be.greaterThan(inputRect.right);
          });
          cy.get('input[type="tel"]')
            .should('have.attr', 'aria-invalid', 'true')
            .invoke('attr', 'aria-describedby')
            .then((describedBy) => {
              cy.findByText(errorMessage).should(($error) => {
                const errorId = $error.closest('[aria-live="polite"]').attr('id');
                expect(describedBy?.split(' ')).to.include(errorId);
              });
            });
        });
      cy.findByRole('link', { name: errorMessage }).click();
      cy.contains('label', label).closest('[data-form-component]').find('input[type="tel"]').should('have.focus');
      cy.focused().clear();
      cy.focused().type('12345678');
      cy.findAllByText(errorMessage).should('have.length', 0);
    });
  });

  describe('Form', () => {
    beforeEach(() => {
      cy.visit('/fyllut/phonenumber?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/phone-number/phone-number.spec.ts | PhoneNumber > Form > formats +47 numbers, keeps non-Norwegian numbers unformatted, omits untouched optional field, and downloads values
    it('should test filling out a full form', () => {
      cy.clickIntroPageConfirmation();
      cy.clickNextStep();

      cy.findByRole('heading', { name: 'Visning' }).should('exist');
      cy.contains('label', 'Telefonnummer').closest('[data-form-component]').find('input[type="tel"]').type('12345678');
      cy.contains('label', 'Telefonnummer med landkode')
        .closest('[data-form-component]')
        .find('input[type="tel"]')
        .type('12345678');
      cy.clickNextStep();

      cy.findByRole('heading', { name: 'Validering' }).should('exist');
      cy.contains('label', 'Telefonnummer påkrevd')
        .closest('[data-form-component]')
        .find('input[type="tel"]')
        .type('11223344');
      cy.contains('label', 'Telefonnummer ikke påkrevd')
        .closest('[data-form-component]')
        .find('input[type="tel"]')
        .type('55667788');
      cy.contains('label', 'Telefonnummer landkode påkrevd')
        .closest('[data-form-component]')
        .find('input[type="tel"]')
        .type('12345678');
      cy.clickNextStep();

      cy.findByRole('heading', { name: 'Oppsummering' }).should('exist');
      cy.findByRole('button', { name: TEXTS.grensesnitt.navigation.previous }).should(
        'have.attr',
        'data-variant',
        'secondary',
      );
      cy.findByRole('button', { name: 'Fortsett utfylling' }).should('not.exist');
      cy.findByRole('button', { name: 'Instruksjoner for innsending' }).should('have.attr', 'data-variant', 'primary');
      cy.withinSummaryGroup('Visning', () => {
        cy.contains('Telefonnummer').should('exist');
        cy.contains('12345678').should('exist');
      });
      cy.withinSummaryGroup('Validering', () => {
        cy.contains('Telefonnummer påkrevd').should('exist');
        cy.contains('11223344').should('exist');
      });
      cy.clickDownloadInstructions();

      cy.findByRole('heading', { name: 'Skjemaet er ikke sendt ennå' }).should('exist');
      cy.testDownloadPdf();
    });

    // Playwright: packages/fyllut/playwright/e2e/phone-number/phone-number.spec.ts | PhoneNumber > Form > formats +47 numbers, keeps non-Norwegian numbers unformatted, omits untouched optional field, and downloads values
    it('should not include an untouched phone number with area code in the summary', () => {
      cy.clickIntroPageConfirmation();
      cy.clickNextStep();

      cy.findByRole('heading', { name: 'Visning' }).should('exist');
      cy.contains('label', 'Telefonnummer').closest('[data-form-component]').find('input[type="tel"]').type('12345678');
      cy.contains('label', 'Telefonnummer med landkode')
        .closest('[data-form-component]')
        .find('input[type="tel"]')
        .type('12345678');
      cy.clickNextStep();

      cy.findByRole('heading', { name: 'Validering' }).should('exist');
      cy.contains('label', 'Telefonnummer påkrevd')
        .closest('[data-form-component]')
        .find('input[type="tel"]')
        .type('11223344');
      cy.contains('label', 'Telefonnummer landkode påkrevd')
        .closest('[data-form-component]')
        .find('input[type="tel"]')
        .type('87654321');
      cy.clickNextStep();

      cy.findByRole('heading', { name: 'Oppsummering' }).should('exist');
      cy.withinSummaryGroup('Validering', () => {
        cy.get('dt').should('have.length', 2);
        cy.contains('dt', 'Telefonnummer landkode ikke påkrevd').should('not.exist');
        cy.contains('dd', '+47 87 65 43 21').should('exist');
      });
    });
  });

  describe('Translation', () => {
    beforeEach(() => {
      cy.visit('/fyllut/phonenumber/visning?sub=paper&lang=en');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/phone-number/phone-number.spec.ts | PhoneNumber > Translation > translates phone number labels
    it('should have english label', () => {
      cy.contains('label', 'Telefonnummer (en)').should('exist');
      cy.contains('label', 'Telefonnummer med landkode (en)').should('exist');
    });
  });
});
