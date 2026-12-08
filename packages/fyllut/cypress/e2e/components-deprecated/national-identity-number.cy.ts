describe('NationalIdentityNumber', () => {
  beforeEach(() => {
    cy.defaultIntercepts();
    cy.visit('/fyllut/nationalidentitynumbercypress101/dineOpplysninger?sub=paper');
    cy.defaultWaits();
  });

  // Playwright: packages/fyllut/playwright/e2e/national-identity-number/national-identity-number.spec.ts | NationalIdentityNumber > Validation > validates required, invalid checksum, and allows test-IDs outside production
  it('triggers error when NIN is empty', () => {
    cy.findByRole('radio', { name: 'Ja' }).should('exist').click();
    cy.clickNextStep();
    cy.get('[data-cy=error-summary]')
      .should('exist')
      .within(() => {
        cy.findByRole('link', { name: 'Du må fylle ut: Fødselsnummer / D-nummer' }).should('exist');
      });
  });

  // Playwright: packages/fyllut/playwright/e2e/national-identity-number/national-identity-number.spec.ts | NationalIdentityNumber > Validation > validates required, invalid checksum, and allows test-IDs outside production
  it('triggers error when NIN has invalid checksum', () => {
    cy.findByRole('radio', { name: 'Ja' }).should('exist').click();
    cy.findByRole('textbox', { name: 'Fødselsnummer / D-nummer' }).should('exist').type('18907299827');
    cy.clickNextStep();
    cy.get('[data-cy=error-summary]')
      .should('exist')
      .within(() => {
        cy.findByRole('link', { name: 'Dette er ikke et gyldig fødselsnummer eller d-nummer (11 siffer)' }).should(
          'exist',
        );
      });
  });

  // Playwright: packages/fyllut/playwright/e2e/national-identity-number/national-identity-number.spec.ts | NationalIdentityNumber > Validation > validates required, invalid checksum, and allows test-IDs outside production
  it('allows test-IDs', () => {
    cy.findByRole('radio', { name: 'Ja' }).should('exist').click();
    cy.findByRole('textbox', { name: 'Fødselsnummer / D-nummer' }).should('exist').type('18907299828');
    cy.clickNextStep();
    cy.get('[data-cy=error-summary]')
      .should('exist')
      .within(() => {
        cy.findByRole('link', { name: 'Dette er ikke et gyldig fødselsnummer eller d-nummer (11 siffer)' }).should(
          'not.exist',
        );
      });
  });

  describe('In prod', () => {
    beforeEach(() => {
      cy.defaultIntercepts();
      cy.intercept('GET', 'fyllut/api/config*', { NAIS_CLUSTER_NAME: 'prod-gcp' }).as('getConfig');
      cy.visit('/fyllut/nationalidentitynumbercypress101/dineOpplysninger?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/national-identity-number/national-identity-number.spec.ts | NationalIdentityNumber > Validation > rejects test-IDs in production
    it('does not allow test-ID in production', () => {
      cy.findByRole('radio', { name: 'Ja' }).should('exist').click();
      cy.findByRole('textbox', { name: 'Fødselsnummer / D-nummer' }).should('exist').type('18907299828');
      cy.clickNextStep();
      cy.get('[data-cy=error-summary]')
        .should('exist')
        .within(() => {
          cy.findByRole('link', { name: 'Dette er ikke et gyldig fødselsnummer eller d-nummer (11 siffer)' }).should(
            'exist',
          );
        });
    });
  });
});
