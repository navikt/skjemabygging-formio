/*
 * Tests filling out a basic form with contact information and verifying that the information is displayed in the summary (for both digital/paper)
 */
import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';

const thisYear = new Date().getFullYear();

describe('Basic form', () => {
  beforeEach(() => {
    cy.defaultIntercepts();
    cy.defaultInterceptsMellomlagring();
  });

  const clickNext = (submissionMethod: 'paper' | 'digital') => {
    if (submissionMethod === 'paper') {
      cy.clickNextStep();
    } else {
      cy.clickSaveAndContinue();
    }
  };

  const fillInForm = (submissionMethod: 'paper' | 'digital') => {
    // Steg 1 -> Steg 2
    clickNext(submissionMethod);

    cy.findByRole('combobox', { name: 'Tittel' }).should('exist').click();
    cy.findByText('Fru').should('exist').click();

    if (submissionMethod === 'paper') {
      cy.findByRole('textbox', { name: 'Fornavn' }).should('exist').type('Kari');
      cy.findByRole('textbox', { name: 'Etternavn' }).should('exist').type('Norman');

      cy.findByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller D-nummer?' })
        .should('exist')
        .within(() => {
          cy.findByLabelText('Nei').should('exist').check();
        });

      cy.findByRole('textbox', { name: /Fødselsdato.*dd\.mm\.åååå/ })
        .should('exist')
        .type('10.05.1995');
      cy.findByRole('radiogroup', { name: 'Bor du i Norge?' })
        .should('exist')
        .within(() => {
          cy.findByLabelText('Ja').should('exist').check();
        });

      cy.findByRole('radiogroup', { name: 'Er kontaktadressen en vegadresse eller postboksadresse?' })
        .should('exist')
        .within(() => {
          cy.findByLabelText('Vegadresse').should('exist').check();
        });

      cy.findByRole('textbox', { name: 'Vegadresse' }).should('exist').type('Kirkegata 1');
      cy.findByRole('textbox', { name: 'Postnummer' }).should('exist').type('1234');
      cy.findByRole('textbox', { name: 'Poststed' }).should('exist').type('Nesvik');
      cy.findByRole('textbox', { name: 'Gyldig fra (dd.mm.åååå)' }).should('exist').type(`01.01.${thisYear}`);
    } else {
      cy.findByRole('textbox', { name: 'Fornavn' }).should('have.value', 'Ola');
      cy.findByRole('textbox', { name: 'Etternavn' }).should('have.value', 'Nordmann');
      cy.findByRole('textbox', { name: 'Fornavn' }).should('have.attr', 'readonly');
      cy.findByRole('textbox', { name: 'Etternavn' }).should('have.attr', 'readonly');
      cy.findByRole('textbox', { name: /Fødselsnummer.*[dD]-nummer/ })
        .invoke('val')
        .then((value) => expect(String(value).replace(/\s/g, '')).to.equal('08842748500'));
    }

    cy.findByRole('textbox', { name: 'Velg måned' }).should('exist').type(`01.${thisYear}`);

    // Steg 2 -> Steg 3
    clickNext(submissionMethod);
    cy.findByRole('heading', { level: 2, name: 'Vedlegg' }).should('exist');
    cy.findByRole('radiogroup', { name: /Annen dokumentasjon/ }).within(() => {
      cy.findByRole('radio', { name: TEXTS.statiske.attachment.nei }).check({ force: true });
    });

    // Step 3 -> Oppsummering
    clickNext(submissionMethod);
    cy.findByRoleWhenAttached('heading', { level: 2, name: 'Oppsummering' }).should('exist');

    // Gå tilbake til skjema fra oppsummering, og naviger til oppsummering på nytt
    // for å verifisere at ingen valideringsfeil oppstår grunnet manglende verdier.
    cy.clickShowAllSteps();
    cy.findByRole('link', { name: 'Veiledning' }).click();

    clickNext(submissionMethod);

    cy.findByRoleWhenAttached('heading', { level: 2, name: 'Dine opplysninger' }).should('exist');
    if (submissionMethod === 'paper') {
      cy.findByRoleWhenAttached('textbox', { name: /Fødselsdato.*dd\.mm\.åååå/ }).should('exist');
    } else {
      cy.findByRoleWhenAttached('textbox', { name: 'Fornavn' }).should('have.value', 'Ola');
      cy.findByRoleWhenAttached('textbox', { name: 'Etternavn' }).should('have.value', 'Nordmann');
    }

    clickNext(submissionMethod);
    cy.findByRoleWhenAttached('heading', { level: 2, name: 'Vedlegg' }).should('exist');

    clickNext(submissionMethod);

    // Oppsummering
    cy.findByRoleWhenAttached('heading', { level: 2, name: 'Oppsummering' }).should('exist');
    cy.contains('dt', 'Tittel').next('dd').should('contain.text', 'Fru');

    if (submissionMethod === 'paper') {
      cy.contains('dt', 'Fornavn').next('dd').should('contain.text', 'Kari');
      cy.contains('dt', 'Etternavn').next('dd').should('contain.text', 'Norman');
      cy.contains('dt', /Fødselsdato/)
        .next('dd')
        .should('contain.text', '10.05.1995');
      cy.contains('dt', 'Folkeregistrert adresse').should('not.exist');
    } else {
      cy.contains('dt', 'Fornavn').next('dd').should('contain.text', 'Ola');
      cy.contains('dt', 'Etternavn').next('dd').should('contain.text', 'Nordmann');
    }
  };

  describe("submission method 'paper'", () => {
    beforeEach(() => {
      cy.visit('/fyllut/basicformcypress101/skjema?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/basic-form/basic-form.spec.ts | Basic form > Paper submission > displays form title, navigates to step 2, and blocks step 3 with focusable validation errors
    it('visits the correct form', () => {
      cy.contains('Skjema for Cucumber-testing').should('not.exist');
      cy.contains('Skjema for Cypress-testing').should('exist');
    });

    describe('Step navigation', () => {
      // Playwright: packages/fyllut/playwright/e2e/basic-form/basic-form.spec.ts | Basic form > Paper submission > displays form title, navigates to step 2, and blocks step 3 with focusable validation errors
      it("navigates to step 2 when 'neste steg' is clicked", { defaultCommandTimeout: 10000 }, () => {
        cy.findByRole('heading', { level: 2, name: 'Veiledning' }).should('exist');

        cy.clickNextStep();
        cy.findByRole('heading', { level: 2, name: 'Dine opplysninger' }).should('exist');
      });

      // Playwright: packages/fyllut/playwright/e2e/basic-form/basic-form.spec.ts | Basic form > Paper submission > displays form title, navigates to step 2, and blocks step 3 with focusable validation errors
      it('validation errors stops navigation to step 3', () => {
        cy.clickNextStep();
        cy.clickNextStep();
        cy.findByRole('heading', { level: 2, name: 'Dine opplysninger' });
        cy.get('[data-cy=error-summary]')
          .should('exist')
          .within(() => {
            cy.findAllByRole('link', { name: /Du må fylle ut:/ }).should('have.length', 5);
            cy.findByRole('link', { name: 'Du må fylle ut: Fornavn' }).click();
          });
        cy.findByRole('textbox', { name: 'Fornavn' }).should('have.focus');
      });
    });

    describe('Fill in form', () => {
      // Playwright: packages/fyllut/playwright/e2e/basic-form/basic-form.spec.ts | Basic form > Paper submission > fills in form, visits summary, revisits steps, and verifies summary values
      it('fill in - go to summary - edit form - navigate back to summary', () => {
        fillInForm('paper');
      });
    });
  });

  describe("submission method 'digital'", () => {
    beforeEach(() => {
      cy.visit('/fyllut/basicformcypress101?sub=digital');
      cy.defaultWaits();
    });

    describe('Fill in form', () => {
      // Playwright: packages/fyllut/playwright/e2e/basic-form/basic-form.spec.ts | Basic form > Digital submission > creates draft, uses prefilled identity, and verifies summary roundtrip
      it('fill in - go to summary - edit form - navigate back to summary', () => {
        cy.clickStart();
        cy.wait('@createMellomlagring');
        fillInForm('digital');
      });
    });
  });

  describe('submission method not specified in url', () => {
    beforeEach(() => {
      cy.visit('/fyllut/basicformcypress101');
      cy.defaultWaits();
    });

    describe('Fill in form', () => {
      // Playwright: packages/fyllut/playwright/e2e/basic-form/basic-form.spec.ts | Basic form > Submission method chooser > selects paper submission from chooser and opens paper intro
      it('select submission method paper - fill in - go to summary - edit form - navigate back to summary', () => {
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendOnPaper }).click();
        cy.findByRole('heading', { name: TEXTS.statiske.introPage.title });
        cy.clickStart();
        fillInForm('paper');
      });

      // Playwright: packages/fyllut/playwright/e2e/basic-form/basic-form.spec.ts | Basic form > Submission method chooser > selects digital submission from chooser, creates draft, and opens digital intro
      it('select submission method digital - fill in - go to summary - edit form - navigate back to summary', () => {
        cy.clickSendDigital();
        cy.findByRole('heading', { name: TEXTS.statiske.introPage.title });
        cy.clickStart();
        cy.wait('@createMellomlagring');
        fillInForm('digital');
      });
    });
  });
});
