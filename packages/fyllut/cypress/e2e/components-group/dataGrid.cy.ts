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

    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > display > renders legend, description, row title without numbering, and default or custom buttons
    it('should render label as legend', () => {
      cy.findByRole('group', { name: groupName }).find('> legend').should('contain.text', 'Repeterende data');
    });

    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > display > renders legend, description, row title without numbering, and default or custom buttons
    it('should render description', () => {
      cy.findByRole('group', { name: groupName })
        .findByText('Beskrivelse av tabellen')
        .should('be.visible')
        .and('have.css', 'margin', '0px');
    });

    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > display > renders legend, description, row title without numbering, and default or custom buttons
    it('should render rowTitle per row without numbering', () => {
      cy.findByRole('group', { name: groupName }).findByRole('heading', { level: 3, name: 'Rad' }).should('be.visible');
    });

    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > display > renders legend, description, row title without numbering, and default or custom buttons
    it('should not show remove button on the only row', () => {
      cy.get('[data-component-key="datagrid1"]').within(() => {
        cy.findByRole('button', { name: 'Fjern rad' }).should('not.exist');
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > display > keeps focus while typing in the first row after removing the second row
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

    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > display > renders legend, description, row title without numbering, and default or custom buttons
    it('should show default addAnother button text when not customized', () => {
      cy.get('[data-component-key="datagrid2"]')
        .findByRole('button', { name: /Legg til/i })
        .should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > display > renders legend, description, row title without numbering, and default or custom buttons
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

    // Playwright: dropped (visual detail: CSS row card background color, margin, and layout geometry)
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

    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > max rows > hides add button at max rows, moves focus to last row, and restores add button after remove
    it('should hide the add button when the max number of rows is reached', () => {
      cy.get('[data-component-key="datagrid3"]').within(() => {
        addPeriod();
        addPeriod();
        cy.findAllByRole('textbox', { name: 'Periode' }).should('have.length', 3);
        cy.findByRole('button', { name: 'Legg til periode' }).should('not.exist');
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > max rows > hides add button at max rows, moves focus to last row, and restores add button after remove
    it('should move focus to the last row when the add button disappears', () => {
      cy.get('[data-component-key="datagrid3"]').within(() => {
        addPeriod();
        addPeriod();
        cy.findAllByRole('textbox', { name: 'Periode' }).last().should('have.focus');
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > max rows > hides add button at max rows, moves focus to last row, and restores add button after remove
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

    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > translation > translates label, description, row title, add button, and child labels
    it('should translate label', () => {
      cy.findByRole('group', { name: translatedGroupName })
        .find('> legend')
        .should('contain.text', 'Repeterende data (en)');
    });

    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > translation > translates label, description, row title, add button, and child labels
    it('should translate description', () => {
      cy.findByRole('group', { name: translatedGroupName })
        .findByText('Beskrivelse av tabellen (en)')
        .should('be.visible');
    });

    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > translation > translates label, description, row title, add button, and child labels
    it('should translate rowTitle', () => {
      cy.findByRole('group', { name: translatedGroupName })
        .findByRole('heading', { level: 3, name: 'Rad (en)' })
        .should('be.visible');
    });

    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > translation > translates label, description, row title, add button, and child labels
    it('should translate addAnother button text', () => {
      cy.get('[data-component-key="datagrid1"]')
        .findByRole('button', { name: /Legg til rad \(en\)/i })
        .should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/data-grid/data-grid.spec.ts | DataGrid > translation > translates label, description, row title, add button, and child labels
    it('should translate child component labels', () => {
      cy.findAllByRole('textbox', { name: 'Navn (en)' }).first().should('exist');
    });
  });
});
