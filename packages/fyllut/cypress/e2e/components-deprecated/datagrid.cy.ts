/*
 * Tests datagrid component
 */
describe('Datagrid', () => {
  before(() => {
    cy.configMocksServer();
  });

  beforeEach(() => {
    cy.defaultIntercepts();
    cy.defaultInterceptsMellomlagring();
    cy.mocksRestoreRouteVariants();
  });

  after(() => {
    cy.mocksRestoreRouteVariants();
  });

  describe('Optional fields in datagrid', () => {
    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > row state and React components > preserves edited React field values when adding and removing a row after returning from summary
    it('does not reset values in react rendered fields inside datagrid when adding a new row', () => {
      cy.visit('/fyllut/datagridreact?sub=digital');
      cy.defaultWaits();
      cy.clickStart();
      cy.wait('@createMellomlagring');
      cy.findByRole('checkbox', { name: 'Avkryssingsboks inni datagrid (valgfritt)' }).check();
      cy.findByRole('textbox', { name: 'Dato inni datagrid' }).type('15.01.2022');
      cy.selectCombobox('Nedtrekksmeny inni datagrid', 'F');
      cy.findByRole('radio', { name: 'Nei' }).check();
      cy.findByRole('textbox', { name: 'Tekstområde inni datagrid' }).type('Lorem Ipsum');
      cy.findByRole('textbox', { name: 'Tekstfelt inni datagrid' }).type('Hund');
      cy.findByRole('textbox', { name: 'IBAN' }).type('NO9386011117947');
      cy.clickSaveAndContinue();
      cy.wait('@updateMellomlagring');
      cy.findByRoleWhenAttached('heading', { level: 2, name: 'Oppsummering' }).should('exist');
      cy.clickPreviousStep();

      // check original values
      cy.findByRole('checkbox', { name: 'Avkryssingsboks inni datagrid (valgfritt)' }).should('be.checked');
      cy.findByRole('textbox', { name: 'Dato inni datagrid' }).should('have.value', '15.01.2022');
      cy.withinComponent('Nedtrekksmeny inni datagrid', () => {
        cy.assertCombobox('Ferge');
      });
      cy.findByRole('radio', { name: 'Nei' }).should('be.checked');
      cy.findByRole('textbox', { name: 'Tekstområde inni datagrid' }).should('have.value', 'Lorem Ipsum');
      cy.findByRole('textbox', { name: 'Tekstfelt inni datagrid' }).should('have.value', 'Hund');
      cy.findByRole('textbox', { name: 'IBAN' }).should('have.value', 'NO93 8601 1117 947');

      // change values
      cy.findByRole('checkbox', { name: 'Avkryssingsboks inni datagrid (valgfritt)' }).click();
      cy.findByRole('textbox', { name: 'Dato inni datagrid' }).type('{selectall}24.12.1999');
      cy.findByRole('combobox', { name: 'Nedtrekksmeny inni datagrid' }).type('Bu');
      cy.findByRole('option', { name: 'Buss' }).click();
      cy.findByRole('radio', { name: 'Ja' }).check();
      cy.findByRole('textbox', { name: 'Tekstområde inni datagrid' }).type('{selectall}En vegg av tekst');
      cy.findByRole('textbox', { name: 'Tekstfelt inni datagrid' }).type('{selectall}Katt');
      cy.findByRole('textbox', { name: 'IBAN' }).type('{selectall}NO9384011117333');

      cy.findByRole('button', { name: 'Legg til' }).click();
      cy.findAllByRole('button', { name: 'Fjern' }).last().click();

      // check that no values were reset to original
      cy.findByRole('checkbox', { name: 'Avkryssingsboks inni datagrid (valgfritt)' }).should('not.be.checked');
      cy.findByRole('textbox', { name: 'Dato inni datagrid' }).should('have.value', '24.12.1999');
      cy.withinComponent('Nedtrekksmeny inni datagrid', () => {
        cy.assertCombobox('Buss');
      });
      cy.findByRole('radio', { name: 'Ja' }).should('be.checked');
      cy.findByRole('textbox', { name: 'Tekstområde inni datagrid' }).should('have.value', 'En vegg av tekst');
      cy.findByRole('textbox', { name: 'Tekstfelt inni datagrid' }).should('have.value', 'Katt');
      cy.findByRole('textbox', { name: 'IBAN' }).should('have.value', 'NO93 8401 1117 333');
    });

    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > optional fields and summary > does not show validation errors for optional fields and omits empty rows from summary
    it('does not trigger validation error on optional fields in datagrid rows (if datagrid has required: false)', () => {
      cy.visit('/fyllut/datagrid123?sub=digital');
      cy.defaultWaits();
      cy.clickStart();
      cy.findByRole('button', { name: 'Legg til' }).click();
      cy.clickSaveAndContinue();
      cy.findByText('For å gå videre må du rette opp følgende:').should('not.exist');
      cy.findByText('Dette er ikke et gyldig kontonummer').should('not.exist');
      cy.findByText('Dette er ikke et gyldig organisasjonsnummer').should('not.exist');
      cy.findByText('Dette er ikke et gyldig fødselsnummer eller D-nummer').should('not.exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > optional fields and summary > does not show validation errors for optional fields and omits empty rows from summary
    it('does not display empty datagrid rows on summary page', () => {
      cy.visit('/fyllut/datagrid123?sub=digital');
      cy.defaultWaits();
      cy.clickStart();
      cy.findByRole('button', { name: 'Legg til' }).click();
      cy.clickSaveAndContinue();
      cy.findByRole('heading', { name: 'Oppsummering' }).should('be.visible');
      cy.get('.data-grid__row').should('not.exist');
    });
  });

  describe('Datagrid inside container', () => {
    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > nested inside conditional container > displays datagrid values from a conditional container on summary
    it('displays fields on summary page', () => {
      cy.visit('/fyllut/containerdatagrid123?sub=digital');
      cy.defaultWaits();
      cy.clickStart();
      cy.clickSaveAndContinue();
      cy.findByRole('radiogroup', { name: 'Vis beholder med repeterende data' }).within(() => {
        cy.findByRole('radio', { name: 'Ja' }).check();
      });
      cy.findByRole('textbox', { name: 'Tekstfelt i datagrid' }).type('Sjokolade');
      cy.findByRole('textbox', { name: 'Dato i datagrid' }).type('12.02.2024');
      cy.clickSaveAndContinue();
      cy.findByRole('heading', { name: 'Oppsummering' }).shouldBeVisible();
      cy.findByText('Sjokolade').shouldBeVisible();
      cy.findByText('12.02.2024').shouldBeVisible();
    });

    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > nested inside conditional container > hydrates multiple datagrid rows inside a conditional container from a saved digital draft
    it('gets populated with values from mellomlagring', () => {
      cy.mocksUseRouteVariant('get-soknad:containerdatagrid123-complete');
      cy.visit(
        '/fyllut/containerdatagrid123/oppsummering?sub=digital&innsendingsId=b5ea6d20-cc84-4562-9051-ecd5d9a24220',
      );
      cy.defaultWaits();
      cy.findByRole('heading', { name: 'Oppsummering' }).shouldBeVisible();
      cy.findByText('Tekstfelt-verdi').shouldBeVisible();
      cy.findByText('31.12.2025').shouldBeVisible();
      cy.findByText('Tekstfelt-verdi2').shouldBeVisible();
      cy.findByText('31.12.2026').shouldBeVisible();
    });
  });

  describe('Datagrid logic bug', () => {
    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > conditional logic and validation > keeps typed digits in a conditional currency field inside a datagrid
    it('make sure we can enter values without logic refresh', () => {
      cy.visit('/fyllut/datagridlogicbug/reisemateOgUtgifter?sub=paper');
      cy.defaultWaits();
      cy.findByRole('checkbox', { name: 'Buss / trikk / t-bane' }).check();
      cy.findByRole('textbox', { name: 'Beløp for buss / trikk / t-bane' }).type('123', { delay: 500 });
      cy.findByRole('textbox', { name: 'Beløp for buss / trikk / t-bane' }).should('have.value', '123');
    });
  });

  describe('Datagrid and fieldsets', () => {
    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > conditional logic and validation > validates required fields inside a datagrid with and without a fieldset and focuses fields from errors
    it('validates components inside lone fieldset inside datagrid on click next step', () => {
      cy.visit('/fyllut/datagrid001/dinSituasjon?sub=paper');
      cy.defaultWaits();
      cy.clickNextStep();
      cy.get('[data-cy=error-summary]')
        .should('exist')
        .within(() => {
          cy.get('a').should('have.length', 2);
          cy.findByRole('link', { name: 'Du må fylle ut: Etternavn' }).should('exist');
          cy.findByRole('link', { name: 'Du må fylle ut: Fornavn' }).should('exist').click({ force: true });
        });

      cy.findByRole('textbox', { name: 'Fornavn' }).should('have.focus').type('Ola');
      cy.findByRole('textbox', { name: 'Etternavn' }).type('Li');
      cy.clickNextStep();
      cy.url().should('include', '/kjaeledyr');
    });

    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > conditional logic and validation > validates required fields inside a datagrid with and without a fieldset and focuses fields from errors
    it('validates components inside datagrid (no fieldset) on click next step', () => {
      cy.visit('/fyllut/datagrid001/kjaeledyr?sub=paper');
      cy.defaultWaits();
      cy.clickNextStep();
      cy.get('[data-cy=error-summary]')
        .should('exist')
        .within(() => {
          cy.get('a').should('have.length', 2);
          cy.findByRole('link', { name: 'Du må fylle ut: Alder' }).should('exist');
          cy.findByRole('link', { name: 'Du må fylle ut: Navn' }).should('exist').click({ force: true });
        });

      cy.findByRole('textbox', { name: 'Navn' }).should('have.focus').type('Fido');
      cy.findByRole('textbox', { name: 'Alder' }).type('11');
      cy.clickNextStep();
      cy.url().should('include', '/oppsummering');
    });
  });

  describe('Datagrid with selectboxes and conditionals', () => {
    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > conditional logic and validation > keeps focus on selectbox checkboxes when toggling conditional components inside a datagrid
    it('keeps focus on checkbox', () => {
      cy.visit('/fyllut/datagrid001/diverse?sub=paper');
      cy.defaultWaits();

      // check 'melk' og verifiser at fokus beholdes
      cy.findByRole('group', { name: 'Ingredienser' }).within(() => {
        cy.findByLabelText('Melk').should('exist').click();
      });
      cy.findByRole('radiogroup', { name: 'Kjøpte du varene rett fra bonden?' }).should('exist');
      cy.findByText('Husk å legge med kvittering på utgiftene til melk').should('exist');
      cy.findByLabelText('Melk').should('have.focus');

      // check 'avokado' og verifiser at fokus beholdes
      cy.findByRole('group', { name: 'Ingredienser' }).within(() => {
        cy.findByLabelText('Avokado').should('exist').click();
      });
      cy.findByRole('textbox', { name: 'Hva var prisen per avokado?' }).should('exist');
      cy.findByLabelText('Avokado').should('have.focus');

      // uncheck 'melk' og verifiser at fokus beholdes
      cy.findByRole('group', { name: 'Ingredienser' }).within(() => {
        cy.findByLabelText('Melk').should('exist').should('be.checked').click();
      });
      cy.findByText('Husk å legge med kvittering på utgiftene til melk').should('not.exist');
      cy.findByLabelText('Melk').should('have.focus');
    });
  });
});
