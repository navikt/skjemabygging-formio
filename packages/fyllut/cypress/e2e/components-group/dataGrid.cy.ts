// Aksel includes the fieldset description in the group's accessible name.
const groupName = 'Repeterende data Beskrivelse av tabellen';
const translatedGroupName = 'Repeterende data (en) Beskrivelse av tabellen (en)';

describe('DataGrid', () => {
  beforeEach(() => {
    cy.defaultIntercepts();
  });

  describe('Display', () => {
    beforeEach(() => {
      cy.visit('/fyllut/datagrid/visning?sub=paper');
      cy.defaultWaits();
    });

    it('should render label as legend', () => {
      cy.findByRole('group', { name: groupName }).find('> legend').should('contain.text', 'Repeterende data');
    });

    it('should render description', () => {
      cy.findByRole('group', { name: groupName })
        .findByText('Beskrivelse av tabellen')
        .should('be.visible')
        .and('have.css', 'margin', '0px');
    });

    it('should render rowTitle per row without numbering', () => {
      cy.findByRole('group', { name: groupName }).findByRole('heading', { level: 3, name: 'Rad' }).should('be.visible');
    });

    it('should not show remove button on the only row', () => {
      cy.get('[data-component-key="datagrid1"]').within(() => {
        cy.findByRole('button', { name: 'Fjern rad' }).should('not.exist');
      });
    });

    it('should keep focus while typing in the first row after removing the second row', () => {
      cy.get('[data-component-key="datagrid1"]')
        .findByRole('button', { name: /Legg til rad/i })
        .click();
      cy.findAllByRole('button', { name: 'Fjern rad' }).last().click();
      cy.findAllByRole('textbox', { name: 'Navn' }).should('have.length', 1);
      cy.findByRole('textbox', { name: 'Navn' }).type('Test');
      cy.findByRole('textbox', { name: 'Navn' }).should('have.value', 'Test').and('have.focus');
      cy.get('[data-component-key="datagrid1"]').within(() => {
        cy.findByRole('button', { name: 'Fjern rad' }).should('not.exist');
      });
    });

    it('should show default addAnother button text when not customized', () => {
      cy.get('[data-component-key="datagrid2"]')
        .findByRole('button', { name: /Legg til/i })
        .should('exist');
    });

    it('should show custom removeAnother text after adding a row', () => {
      cy.get('[data-component-key="datagrid1"]')
        .findByRole('button', { name: /Legg til rad/i })
        .click();
      cy.findAllByRole('textbox', { name: 'Navn' }).should('have.length', 2);
      cy.findByRole('group', { name: groupName }).within(() => {
        cy.findAllByRole('heading', { level: 3, name: 'Rad' }).should('have.length', 2);
        cy.findAllByRole('button', { name: 'Fjern rad' }).should('have.length', 2);
      });
    });

    it('should use blue row cards with the remove action below the fields', () => {
      cy.get('[data-component-key="datagrid1"]')
        .findByRole('button', { name: /Legg til rad/i })
        .click();
      cy.findAllByRole('textbox', { name: 'Navn' })
        .first()
        .closest('[data-component-key]')
        .should(($field) => {
          const content = $field[0].parentElement!;
          const row = content.parentElement!;
          const fieldBox = $field[0].firstElementChild!;
          const remove = row.lastElementChild!;
          const rowStyle = getComputedStyle(row);

          expect(rowStyle.backgroundColor).to.equal('rgb(238, 246, 252)');
          expect(getComputedStyle(fieldBox).marginBottom).to.equal('0px');
          expect(remove.textContent).to.equal('Fjern rad');
          expect(remove.getBoundingClientRect().top).to.be.at.least(content.getBoundingClientRect().bottom);
        });
    });
  });

  describe('Max rows', () => {
    const addPeriod = () => cy.findByRole('button', { name: 'Legg til periode' }).click();

    beforeEach(() => {
      cy.visit('/fyllut/datagrid/visning?sub=paper');
      cy.defaultWaits();
    });

    it('should hide the add button when the max number of rows is reached', () => {
      cy.get('[data-component-key="datagrid3"]').within(() => {
        addPeriod();
        addPeriod();
        cy.findAllByRole('textbox', { name: 'Periode' }).should('have.length', 3);
        cy.findByRole('button', { name: 'Legg til periode' }).should('not.exist');
      });
    });

    it('should move focus to the last row when the add button disappears', () => {
      cy.get('[data-component-key="datagrid3"]').within(() => {
        addPeriod();
        addPeriod();
        cy.findAllByRole('textbox', { name: 'Periode' }).last().should('have.focus');
      });
    });

    it('should show the add button again after removing a row', () => {
      cy.get('[data-component-key="datagrid3"]').within(() => {
        addPeriod();
        addPeriod();
        cy.findAllByRole('button', { name: 'Fjern periode' }).last().click();
        cy.findAllByRole('textbox', { name: 'Periode' }).should('have.length', 2);
        cy.findByRole('button', { name: 'Legg til periode' }).should('exist');
      });
    });
  });

  describe('Translation', () => {
    beforeEach(() => {
      cy.visit('/fyllut/datagrid/visning?sub=paper&lang=en');
      cy.defaultWaits();
    });

    it('should translate label', () => {
      cy.findByRole('group', { name: translatedGroupName })
        .find('> legend')
        .should('contain.text', 'Repeterende data (en)');
    });

    it('should translate description', () => {
      cy.findByRole('group', { name: translatedGroupName })
        .findByText('Beskrivelse av tabellen (en)')
        .should('be.visible');
    });

    it('should translate rowTitle', () => {
      cy.findByRole('group', { name: translatedGroupName })
        .findByRole('heading', { level: 3, name: 'Rad (en)' })
        .should('be.visible');
    });

    it('should translate addAnother button text', () => {
      cy.get('[data-component-key="datagrid1"]')
        .findByRole('button', { name: /Legg til rad \(en\)/i })
        .should('exist');
    });

    it('should translate child component labels', () => {
      cy.findAllByRole('textbox', { name: 'Navn (en)' }).first().should('exist');
    });
  });

  describe('Conditionals', () => {
    it('should show a row field when its conditional points at a field outside the grid', () => {
      cy.visit('/fyllut/datagrid/betingelseutenforrad?sub=paper');
      cy.defaultWaits();
      cy.findByRole('textbox', { name: 'Felt i rad' }).should('not.exist');
      cy.findByRole('radio', { name: 'Ja' }).click();
      cy.findByRole('textbox', { name: 'Felt i rad' }).should('exist');
      cy.findByRole('radio', { name: 'Nei' }).click();
      cy.findByRole('textbox', { name: 'Felt i rad' }).should('not.exist');
    });
  });

  describe('Summary', () => {
    it('should hide a form group in a row when its nested group has no values', () => {
      cy.visit('/fyllut/datagrid/tomgruppeirad?sub=paper');
      cy.defaultWaits();
      cy.findByRole('textbox', { name: 'Navn i rad' }).type('Ola');
      cy.clickNextStep();

      cy.url().should('include', '/oppsummering');
      cy.findByText('Ola').should('exist');
      cy.findByText('Gruppe i rad').should('not.exist');
    });

    it('should show a form group in a row when it has text for the summary', () => {
      cy.visit('/fyllut/datagrid/tomgruppeirad?sub=paper');
      cy.defaultWaits();
      cy.findByRole('textbox', { name: 'Navn i rad' }).type('Ola');
      cy.clickNextStep();

      cy.url().should('include', '/oppsummering');
      cy.findByText('Gruppe med tekst i rad').should('exist');
      cy.findByText('Tekst som vises i oppsummeringen').should('exist');
    });

    it('should show row text only in rows where its conditional is met', () => {
      cy.visit('/fyllut/datagrid/betingelserirad?sub=paper');
      cy.defaultWaits();
      cy.findByRole('textbox', { name: 'Barnets navn' }).type('Ola');
      cy.findByRole('radio', { name: 'Ja' }).click();
      cy.findByRole('button', { name: /Legg til/ }).click();
      cy.findAllByRole('textbox', { name: 'Barnets navn' }).last().type('Kari');
      cy.findAllByRole('radio', { name: 'Nei' }).last().click();
      cy.findAllByText('Barnet bor ikke hos deg').should('have.length', 1);
      cy.clickNextStep();
      cy.findByRole('textbox', { name: 'Navn i rad' }).type('Per');
      cy.clickNextStep();

      cy.url().should('include', '/oppsummering');
      cy.findAllByText('Barnet bor ikke hos deg').should('have.length', 1);
      cy.findByText('Kari')
        .closest('dl')
        .within(() => {
          cy.findByText('Barnet bor ikke hos deg').should('exist');
        });
    });
  });
});
