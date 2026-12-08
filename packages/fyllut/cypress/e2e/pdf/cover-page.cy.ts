import { expect } from 'chai';

describe('Cover page', () => {
  before(() => {
    cy.configMocksServer();
  });

  beforeEach(() => {
    cy.defaultIntercepts();
    cy.mocksRestoreRouteVariants();
  });

  // Playwright: packages/fyllut/playwright/e2e/cover-page/cover-page.spec.ts | Cover page > creates a cover page for an identified person
  it('should create cover page', () => {
    cy.mocksUseRouteVariant('foersteside:success-tc08a');

    cy.visit('/fyllut/coverpageperson?sub=paper');
    cy.defaultWaits();

    cy.clickIntroPageConfirmation();
    cy.clickStart();
    cy.findByRole('radiogroup', { name: /Har du norsk fødselsnummer eller d-nummer/ }).within(() => {
      cy.findByRole('radio', { name: 'Ja' }).check();
    });
    cy.findByRole('textbox', { name: /Fødselsnummer eller d-nummer/ }).type('20905995783');
    cy.clickNextStep();

    cy.intercept('POST', '/fyllut/api/documents/cover-page-and-application', (req) => {
      req.on('response', (res) => {
        expect(res.statusCode).to.eq(200);
      });
    }).as('downloadPdf');

    cy.clickShowAllSteps();
    cy.findByRole('link', { name: /Oppsummering|Summary/ }).click();
    cy.findByRole('heading', { name: /Oppsummering|Summary/ }).shouldBeVisible();
    cy.findByRole('button', { name: 'Instruksjoner for innsending' }).click();
    cy.findByRole('button', { name: /Last ned skjema|Download form/ }).click();
    cy.wait('@downloadPdf');

    cy.findByText(/Nedlastingen er ferdig/).shouldBeVisible();
  });

  // Playwright: packages/fyllut/playwright/e2e/cover-page/cover-page.spec.ts | Cover page > creates a cover page with an organization number as bruker
  it('should create cover page with organization number as bruker', () => {
    cy.mocksUseRouteVariant('foersteside:success-organizationnumber');

    cy.visit('/fyllut/coverpageorganizationnumber?sub=paper');
    cy.defaultWaits();

    cy.clickIntroPageConfirmation();
    cy.clickNextStep();
    cy.findAllByRole('textbox', { name: 'Organisasjonsnummer' }).first().type('889640782');
    cy.clickNextStep();

    cy.intercept('POST', '/fyllut/api/documents/cover-page-and-application', (req) => {
      req.on('response', (res) => {
        expect(res.statusCode).to.eq(200);
      });
    }).as('downloadPdf');

    cy.findByRole('button', { name: 'Instruksjoner for innsending' }).click();
    cy.findByRole('button', { name: /Last ned skjema|Download form/ }).click();
    cy.wait('@downloadPdf');

    cy.findByText(/Nedlastingen er ferdig/).shouldBeVisible();
  });

  // Playwright: packages/fyllut/playwright/e2e/cover-page/cover-page.spec.ts | Cover page > creates a cover page with name and address for an unknown person
  it('should create cover page with name and address for an unknown user', () => {
    cy.mocksUseRouteVariant('foersteside:success-tc08d');

    cy.visit('/fyllut/coverpageunknownperson?sub=paper');
    cy.defaultWaits();

    cy.clickIntroPageConfirmation();
    cy.clickStart();
    cy.findByRole('radiogroup', { name: /Har du norsk fødselsnummer eller d-nummer/ }).within(() => {
      cy.findByRole('radio', { name: 'Nei' }).check();
    });
    cy.findByRole('textbox', { name: 'Fornavn' }).type('Ola');
    cy.findByRole('textbox', { name: 'Etternavn' }).type('Nordmann');
    cy.findByRole('textbox', { name: /Fødselsdato/ }).type('01.01.1980');
    cy.findByRole('radiogroup', { name: 'Bor du i Norge?' }).within(() => cy.findByLabelText('Ja').check());
    cy.findByRole('radiogroup', { name: 'Er kontaktadressen en vegadresse eller postboksadresse?' }).within(() =>
      cy.findByLabelText('Vegadresse').check(),
    );
    cy.findByRole('textbox', { name: 'Vegadresse' }).type('Testveien 1');
    cy.findByRole('textbox', { name: 'Postnummer' }).type('1234');
    cy.findByRole('textbox', { name: 'Poststed' }).type('Plassen');
    cy.findByRole('textbox', { name: /^Gyldig fra/ }).type('18.02.2026');
    cy.clickNextStep();

    cy.intercept('POST', '/fyllut/api/documents/cover-page-and-application').as('downloadPdf');
    cy.findByRole('button', { name: 'Instruksjoner for innsending' }).click();
    cy.findByRole('button', { name: /Last ned skjema|Download form/ }).click();
    cy.wait('@downloadPdf').its('response.statusCode').should('equal', 200);

    cy.findByText(/Nedlastingen er ferdig/).shouldBeVisible();
  });
});
