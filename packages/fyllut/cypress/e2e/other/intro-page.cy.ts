import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';

const privacyLinkText = /hvordan Nav behandler personopplysninger på nav.no/i;

describe('Intro page', () => {
  beforeEach(() => {
    cy.defaultIntercepts();
  });

  describe('Submission type "paper"', () => {
    beforeEach(() => {
      cy.visit('/fyllut/intropagepaper?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/intro-page/intro-page.spec.ts | Intro page > Paper submission > shows validation error when selfDeclaration is not checked
    it('should show validation error is shown when selfDeclaration is not checked', () => {
      cy.clickStart();
      cy.findByText('Du må bekrefte at du vil svare så riktig som du kan.').should('exist');
      cy.findByRole('link', { name: 'Dine opplysninger' }).should('not.exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/intro-page/intro-page.spec.ts | Intro page > Paper submission > starts the form when selfDeclaration is checked
    it('should render form when selfDeclaration is checked', () => {
      cy.clickIntroPageConfirmation();
      cy.clickStart();
      cy.findByText('Du må bekrefte at du vil svare så riktig som du kan.').should('not.exist');
      cy.clickShowAllSteps();
      cy.findByRole('link', { name: 'Dine opplysninger' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/intro-page/intro-page.spec.ts | Intro page > Paper submission > renders privacy link inside data disclosure and hides standalone privacy section
    it('should render privacy link in data disclosure and hide standalone privacy section', () => {
      cy.findByRole('button', { name: 'Hvordan vi behandler personopplysninger' }).should('not.exist');
      cy.findByRole('button', { name: 'Informasjon vi henter om deg' }).click();
      cy.contains('Du kan lese mer om').should('exist');
      cy.contains('a', privacyLinkText)
        .should('have.attr', 'href', 'https://www.nav.no/personvernerklaering')
        .and('have.attr', 'target', '_blank');
    });
  });

  describe('Summary page', () => {
    const selfDeclarationError = 'Du må bekrefte at du vil svare så riktig som du kan.';

    // Playwright: packages/fyllut/playwright/e2e/intro-page/intro-page.spec.ts | Intro page > Summary page self-declaration guard > blocks continuing until selfDeclaration is checked and links back to the intro page
    it('blocks continuing until selfDeclaration is checked and links to the intro page', () => {
      cy.visit('/fyllut/intropagepaper/oppsummering?sub=paper');
      cy.defaultWaits();
      cy.findByRole('heading', { name: TEXTS.statiske.summaryPage.title }).should('exist');

      cy.findByRole('button', { name: TEXTS.grensesnitt.navigation.instructions }).click();
      cy.url().should('include', '/intropagepaper/oppsummering');
      cy.get('[data-cy=error-summary]').within(() => {
        cy.findByRole('link', { name: selfDeclarationError }).click();
      });

      cy.url().should('not.include', 'oppsummering');
      cy.findByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).should('have.focus');
      cy.findByText(selfDeclarationError).should('exist');
      cy.clickIntroPageConfirmation();
      cy.findByText(selfDeclarationError).should('not.exist');
    });
  });

  describe('Submission type "digitalnologin"', () => {
    // Playwright: packages/fyllut/playwright/e2e/intro-page/intro-page.spec.ts | Intro page > Digital no login > displays the deadline by which the user must complete the application
    it('should display the deadline by which the user must complete the application', () => {
      cy.visit('/fyllut/intropagedigitalnologindeadline/legitimasjon?sub=digitalnologin');
      cy.defaultWaits();
      cy.findByRole('heading', { name: 'Legitimasjon' }).should('exist');

      cy.findByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' }).within(() =>
        cy.findByLabelText('Norsk pass').check(),
      );
      cy.uploadFile('id-billy-bruker.jpg', { verifyUpload: true });
      cy.clickNextStep();

      cy.findByRole('heading', { name: /Introduksjon/ }).should('exist');
      cy.findByText(/Du må fullføre innen kl. \d\d\.\d\d/).should('exist');
    });
  });

  describe('Submission type "papernocoverpage"', () => {
    const onlypapernocoverpageFormPath = 'onlypapernocoverpage';

    // Playwright: packages/fyllut/playwright/e2e/intro-page/intro-page.spec.ts | Intro page > Paper no cover page > renders intro page directly when only paper-no-cover-page is supported
    it('should render intro page when only paper-no-cover-page is supported', () => {
      cy.visit(`/fyllut/${onlypapernocoverpageFormPath}`);
      cy.defaultWaits();
      cy.findByRole('heading', { name: TEXTS.grensesnitt.introPage.title }).shouldBeVisible();
      cy.contains('Etter utfylling må du laste ned det ferdig utfylte skjemaet som en pdf-fil.').should('exist');
      cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendDigitalLoggedIn }).should('not.exist');
      cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendOnPaper }).should('not.exist');
    });
  });

  describe('Submission type combinations', () => {
    describe('Form with paper, digital and papernocoverpage', () => {
      const multiplesubtypesFormPath = 'multiplesubtypes';

      // Playwright: packages/fyllut/playwright/e2e/intro-page/intro-page.spec.ts | Intro page > Submission type combinations > renders submission method selector for paper, digital and paper-no-cover-page
      it('should render page for selecting submission type', () => {
        cy.visit(`/fyllut/${multiplesubtypesFormPath}`);
        cy.defaultWaits();
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendDigitalLoggedIn }).should('exist');
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendOnPaper }).should('exist');
      });

      // Playwright: packages/fyllut/playwright/e2e/intro-page/intro-page.spec.ts | Intro page > Submission type combinations > renders paper intro page for multi-subtype form
      it('should render paper intro page', () => {
        cy.visit(`/fyllut/${multiplesubtypesFormPath}?sub=paper`);
        cy.defaultWaits();
        cy.findByRole('heading', { name: TEXTS.grensesnitt.introPage.title }).shouldBeVisible();
        cy.contains('Du må fylle ut skjemaet digitalt, og så sende det i posten.').should('exist');
        cy.findByRole('button', { name: 'Vi lagrer svar underveis' }).should('not.exist');
        cy.clickIntroPageConfirmation();
        cy.clickNextStep();
        cy.findByRole('heading', { name: 'Dine opplysninger' }).shouldBeVisible();
      });

      // Playwright: packages/fyllut/playwright/e2e/intro-page/intro-page.spec.ts | Intro page > Submission type combinations > renders digital intro page for multi-subtype form
      it('should render digital intro page', () => {
        cy.visit(`/fyllut/${multiplesubtypesFormPath}?sub=digital`);
        cy.defaultWaits();
        cy.findByRole('heading', { name: TEXTS.grensesnitt.introPage.title }).shouldBeVisible();
        cy.findByRole('button', { name: 'Vi lagrer svar underveis' }).click();
        cy.contains('Vi lagrer et utkast av skjemaet automatisk').should('exist');
        cy.clickIntroPageConfirmation();
        cy.clickSaveAndContinue();
        cy.findByRole('heading', { name: 'Dine opplysninger' }).shouldBeVisible();
      });
    });

    describe('Form with papernocoverpage and staticpdf', () => {
      const papernocoverpagestaticpdfFormPath = 'papernocoverpagestaticpdf';

      // Playwright: packages/fyllut/playwright/e2e/intro-page/intro-page.spec.ts | Intro page > Submission type combinations > renders intro page directly when staticpdf and paper-no-cover-page are combined
      it('should render intro page correctly even if staticpdf', () => {
        cy.visit(`/fyllut/${papernocoverpagestaticpdfFormPath}`);
        cy.defaultWaits();
        cy.findByRole('heading', { name: TEXTS.grensesnitt.introPage.title }).shouldBeVisible();
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendDigitalLoggedIn }).should('not.exist');
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendOnPaper }).should('not.exist');
      });
    });
  });
});
