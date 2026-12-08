import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';
import { expect } from 'chai';

const digitalLinkLoggedInName = TEXTS.grensesnitt.introPage.sendDigitalLoggedIn;

function assertDigitalLinksNotExist() {
  cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendDigital }).should('not.exist');
  cy.findByRole('link', { name: digitalLinkLoggedInName }).should('not.exist');
}

describe('Submission Type', () => {
  beforeEach(() => {
    cy.defaultIntercepts();
  });

  describe('Type: Paper', () => {
    // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Paper > shows custom text on the PDF download button
    it('shows custom text on the PDF download button', () => {
      cy.visit('/fyllut/customdownloadbuttontext?sub=paper');
      cy.defaultWaits();

      cy.clickStart();
      cy.findByRole('textbox', { name: 'Tekstfelt' }).type('test');
      cy.clickNextStep();
      cy.findByRole('button', { name: TEXTS.grensesnitt.navigation.instructions }).click();

      cy.findByRole('button', { name: 'Last ned fullmaktsskjema' }).should('exist');
    });

    describe('Go to intro page', () => {
      beforeEach(() => {
        // sub=paper gets automatically added when running on build code
        cy.visit('/fyllut/submissiontypespaper?sub=paper');
        cy.defaultWaits();
      });

      // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Paper > Intro page > renders attachment links when vedleggskjema field exists
      it('should render attachment links when vedleggskjema field exists', () => {
        cy.clickStart();
        cy.findByRole('textbox', { name: 'Tekstfelt' }).type('test');
        cy.clickNextStep();

        cy.findByRole('radiogroup', { name: 'Nav skjema test' }).within(() => {
          cy.findByLabelText(TEXTS.statiske.attachment.leggerVedNaa).click();
        });

        cy.findByRole('radiogroup', { name: /Annen dokumentasjon/ }).within(() => {
          cy.findByLabelText(TEXTS.statiske.attachment.nei).click();
        });

        cy.clickNextStep();

        cy.clickDownloadInstructions();

        cy.findByText('Her er litt forklaring').should('not.exist');
        cy.get('a[href="/fyllut/nav100754?sub=papernocoverpage"]')
          .should('exist')
          .should('have.attr', 'target', '_blank')
          .should('contain', 'Nav skjema test');
      });

      // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Paper > Intro page > shows attachments in stepper
      it('Should show attachments', () => {
        cy.clickStart();

        cy.clickShowAllSteps();
        cy.findByRole('link', { name: 'Vedlegg' }).should('exist');
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Paper > shows error when using digital submission type on paper-only form
    it('Use digital submission type on paper only', () => {
      cy.defaultInterceptsMellomlagring();
      cy.visit('/fyllut/submissiontypespaper?sub=digital');
      cy.defaultWaits();
      cy.findByRole('heading', { name: 'Ugyldig innsendingsvalg' }).should('exist');
      cy.get('@createMellomlagring.all').should('have.length', 0);
      cy.url().should('not.include', 'innsendingsId');
    });

    // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Paper > adds sub=paper when missing
    it('Add sub if missing (INCLUDE_DIST_TESTS)', () => {
      cy.skipIfNoIncludeDistTests();

      cy.visit('/fyllut/submissiontypespaper');
      cy.defaultWaits();
      cy.url().should('include', 'sub=paper');
    });
  });

  describe('Type: Digital', () => {
    describe('Go to intro page', () => {
      beforeEach(() => {
        // sub=digital gets automatically added when running on build code
        cy.visit('/fyllut/submissiontypesdigital?sub=digital');
        cy.defaultWaits();
      });

      // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Digital > shows link to attachments panel
      it('Do show link to attachments panel', () => {
        cy.clickStart();

        cy.clickShowAllSteps();
        cy.findByRole('link', { name: 'Vedlegg' }).should('exist');
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Digital > shows error when using paper submission type on digital-only form
    it('Use paper submission type on digital only', () => {
      cy.visit('/fyllut/submissiontypesdigital?sub=paper');
      cy.defaultWaits();
      cy.findByRole('heading', { name: 'Ugyldig innsendingsvalg' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Digital > adds sub=digital when missing
    it('Add sub if missing (INCLUDE_DIST_TESTS)', () => {
      cy.skipIfNoIncludeDistTests();
      cy.visit('/fyllut/submissiontypesdigital');
      cy.defaultWaits();
      cy.url().should('include', 'sub=digital');
    });
  });

  describe('Type: Digital No Login', () => {
    // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Digital No Login > goes to upload page
    it('goes to upload page', () => {
      cy.skipIfNoIncludeDistTests();
      cy.visit('/fyllut/submissiontypesdigitalnologin?sub=digitalnologin');
      cy.defaultWaits();
      cy.findByRole('heading', { name: TEXTS.statiske.uploadId.title }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Digital No Login > shows error when using paper submission type on digital-no-login-only form
    it('Use paper submission type on digital no login only', () => {
      cy.visit('/fyllut/submissiontypesdigitalnologin?sub=paper');
      cy.defaultWaits();
      cy.findByRole('heading', { name: 'Ugyldig innsendingsvalg' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Digital No Login > adds sub=digitalnologin when missing
    it('Add sub if missing (INCLUDE_DIST_TESTS)', () => {
      cy.skipIfNoIncludeDistTests();
      cy.visit('/fyllut/submissiontypesdigitalnologin');
      cy.defaultWaits();
      cy.url().should('include', 'sub=digitalnologin');
    });
  });

  describe('Type: Digital and Paper', () => {
    describe('Go to intro page', () => {
      beforeEach(() => {
        cy.visit('/fyllut/submissiontypespaperdigital');
        cy.defaultWaits();
      });

      // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Digital and Paper > Intro page > switches between paper and digital
      it('Change between paper and digital', () => {
        cy.findByRole('link', { name: digitalLinkLoggedInName }).should('exist');
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendOnPaper }).should('exist');

        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendOnPaper }).click();
        cy.url().should('include', 'sub=paper');

        cy.go(-1);

        cy.clickSendDigital();
        cy.url().should('include', 'sub=digital');
      });

      // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Digital and Paper > Intro page > selects paper
      it('Select paper', () => {
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendOnPaper }).click();
        cy.clickStart();

        cy.url().should('include', 'sub=paper');

        cy.findByRole('textbox', { name: 'Tekstfelt' }).type('asdf');
        cy.clickNextStep();

        cy.findByRole('radiogroup', { name: /Annen dokumentasjon/ }).within(() => {
          cy.findByLabelText(TEXTS.statiske.attachment.nei).click();
        });
        cy.clickNextStep();

        cy.findByRole('button', { name: TEXTS.grensesnitt.navigation.instructions }).click();

        cy.findByRole('button', { name: TEXTS.grensesnitt.downloadApplication }).should('exist');
      });

      // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Digital and Paper > Intro page > selects digital
      it('Select digital', () => {
        cy.clickSendDigital();
        cy.clickStart();

        cy.url().should('include', 'sub=digital');

        cy.findByRole('textbox', { name: 'Tekstfelt' }).type('asdf');
        cy.clickSaveAndContinue();

        cy.findByRole('button', { name: TEXTS.grensesnitt.navigation.saveAndContinue }).should('exist');
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Digital and Paper > redirects to intro page when sub is missing on a step URL
    it('Missing sub paper or digital (INCLUDE_DIST_TESTS)', () => {
      cy.skipIfNoIncludeDistTests();

      cy.visit('/fyllut/submissiontypespaperdigital/dineOpplysninger');
      cy.defaultWaits();

      cy.findByRole('heading', { name: 'Dine opplysninger' }).should('not.exist');
      cy.findByRole('link', { name: digitalLinkLoggedInName }).should('exist');
      cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendOnPaper }).should('exist');
    });
  });

  describe('Type: Digital and Digital No Login', () => {
    describe('Go to intro page', () => {
      beforeEach(() => {
        cy.visit('/fyllut/submissiontypesdigitaldigitalnologin');
        cy.defaultWaits();
      });

      // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Digital and Digital No Login > shows the correct link panels
      it('Check that the correct link panels are shown', () => {
        cy.findByRole('link', { name: digitalLinkLoggedInName }).should('exist');
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.noLogin }).should('not.exist');
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendDigitalNoLogin }).should('exist');
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendOnPaper }).should('not.exist');
      });

      // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Digital and Digital No Login > selects digital no login
      it('Select digtal no login', () => {
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendDigitalNoLogin }).click();
        cy.findByRole('heading', { name: TEXTS.statiske.uploadId.title }).should('exist');

        cy.url().should('include', 'sub=digitalnologin');
      });

      // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Digital and Digital No Login > selects digital
      it('Select digital', () => {
        cy.clickSendDigital();
        cy.clickSaveAndContinue();

        cy.url().should('include', 'sub=digital');
      });
    });
  });

  describe('Type: Paper and Digital No Login', () => {
    describe('Go to intro page', () => {
      beforeEach(() => {
        cy.visit('/fyllut/submissiontypespapernologin');
        cy.defaultWaits();
      });

      // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Paper and Digital No Login > shows the correct link panels
      it('Check that the correct link panels are shown', () => {
        assertDigitalLinksNotExist();
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.noLogin }).should('not.exist');
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendDigitalNoLogin }).should('exist');
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendOnPaper }).should('exist');
      });

      // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Paper and Digital No Login > selects paper
      it('Select paper', () => {
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendOnPaper }).click();
        cy.clickStart();

        cy.url().should('include', 'sub=paper');
      });

      // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Paper and Digital No Login > selects digital no login
      it('Select digtal no login', () => {
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendDigitalNoLogin }).click();
        cy.findByRole('heading', { name: TEXTS.statiske.uploadId.title }).should('exist');

        cy.url().should('include', 'sub=digitalnologin');
      });
    });
  });

  describe('Type: Digital, Digital No Login and Paper', () => {
    describe('Go to intro page', () => {
      beforeEach(() => {
        cy.visit('/fyllut/submissiontypespaperdigitalnologin');
        cy.defaultWaits();
      });

      // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Digital, Digital No Login and Paper > toggles between login and no-login submission options
      it('Check that the correct link panels are shown', () => {
        cy.findByRole('link', { name: digitalLinkLoggedInName }).should('exist');
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.noLogin }).should('exist');
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendDigitalNoLogin }).should('not.exist');
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendOnPaper }).should('not.exist');

        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.noLogin }).click();

        cy.findByRole('heading', { name: TEXTS.grensesnitt.introPage.noLogin })
          .should('be.visible')
          .then(($pageTitle) => {
            const pageTitleFontSize = $pageTitle.css('font-size');
            cy.findByRole('heading', { name: 'Submission types paper digital and digital no login form' })
              .should('be.visible')
              .should(($heading) => {
                expect(parseFloat($heading.css('font-size'))).to.be.lessThan(parseFloat(pageTitleFontSize));
              });
          });
        assertDigitalLinksNotExist();
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.noLogin }).should('not.exist');
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendDigitalNoLogin })
          .should('be.visible')
          .closest('[data-color]')
          .should('have.attr', 'data-color', 'accent');
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendOnPaper })
          .should('be.visible')
          .closest('[data-color]')
          .should('have.attr', 'data-color', 'accent');

        cy.findByRole('button', { name: TEXTS.grensesnitt.introPage.changeSubmissionMethod }).click();

        cy.findByRole('heading', { name: TEXTS.grensesnitt.introPage.noLogin }).should('not.exist');
        cy.findByRole('heading', { name: 'Submission types paper digital and digital no login form' }).should(
          'be.visible',
        );
        cy.findByRole('link', { name: digitalLinkLoggedInName }).should('be.visible');
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.noLogin }).should('be.visible');
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendDigitalNoLogin }).should('not.exist');
        cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendOnPaper }).should('not.exist');
      });
    });
  });

  describe('Type: None', () => {
    beforeEach(() => {
      cy.visit('/fyllut/submissiontypesnone');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: None > only allows user to continue from summary page if form is valid
    it('only allows user to continue from summary page if form is valid', () => {
      cy.clickStart();
      cy.url().should('not.include', '?');

      cy.clickShowAllSteps();
      cy.findByRole('link', { name: TEXTS.statiske.summaryPage.title }).click();

      cy.findByRole('heading', { name: TEXTS.statiske.summaryPage.title }).should('exist');
      cy.findByRole('button', { name: TEXTS.grensesnitt.navigation.sendToNav }).should('not.exist');
      cy.clickEditAnswers();

      cy.findByRole('textbox', { name: 'Tekstfelt' }).type('asdf');
      cy.clickNextStep();

      cy.findByRole('radiogroup', { name: 'Nav skjema test' }).within(() => {
        cy.findByLabelText(TEXTS.statiske.attachment.leggerVedNaa).click();
      });
      cy.findByRole('radiogroup', { name: /Annen dokumentasjon/ }).within(() => {
        cy.findByLabelText(TEXTS.statiske.attachment.nei).click();
      });
      cy.clickNextStep();

      cy.get('dl')
        .first()
        .within(() => {
          cy.get('dd').eq(0).should('contain.text', 'asdf');
        });

      cy.findByRole('button', { name: TEXTS.grensesnitt.navigation.instructions }).click();

      cy.findByRole('button', { name: TEXTS.grensesnitt.downloadApplication }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: None > shows submission explanation on download instructions page
    it('should render attachment links when vedleggskjema field exists', () => {
      cy.clickStart();
      cy.findByRole('textbox', { name: 'Tekstfelt' }).type('test');
      cy.clickNextStep();

      cy.findByRole('radiogroup', { name: 'Nav skjema test' }).within(() => {
        cy.findByLabelText(TEXTS.statiske.attachment.leggerVedNaa).click();
      });

      cy.findByRole('radiogroup', { name: /Annen dokumentasjon/ }).within(() => {
        cy.findByLabelText(TEXTS.statiske.attachment.nei).click();
      });

      cy.clickNextStep();

      cy.clickDownloadInstructions();

      cy.findByText('Her er litt forklaring').should('be.visible');
      // TODO: Re-enable when we render attachment list for none submission type
      // cy.get('a[href="/fyllut/nav100754"]')
      //   .should('exist')
      //   .should('have.attr', 'target', '_blank')
      //   .should('contain', 'Nav skjema test');
    });

    // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: None > shows attachments in stepper
    it('Should show attachments', () => {
      cy.clickStart();

      cy.clickShowAllSteps();
      cy.findByRole('link', { name: 'Vedlegg' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: None > redirects when non-supported sub is manually set in URL
    it('redirects when non-supported sub is manually set in url', () => {
      cy.skipIfNoIncludeDistTests();

      cy.visit('/fyllut/submissiontypesnone?sub=digital');
      cy.defaultWaits();
      cy.findByRole('heading', { name: 'Introduksjon' }).should('exist');
      cy.url().should('not.include', 'sub=');
    });

    // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: None > does not add sub if missing
    it('does not add sub if missing (INCLUDE_DIST_TESTS)', () => {
      cy.skipIfNoIncludeDistTests();

      cy.visit('/fyllut/submissiontypesnone');
      cy.defaultWaits();
      cy.url().should('not.include', 'sub=');
    });
  });

  describe('Type: Static PDF and Paper No Cover Page', () => {
    const paperNoCoverPageStaticPdfFormPath = 'papernocoverpagestaticpdf';

    // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Static PDF and Paper No Cover Page > allows filling and downloading through the no-cover-page flow
    it('allows filling and downloading through the no-cover-page flow', () => {
      cy.intercept('POST', '/fyllut/api/documents/application').as('downloadApplication');
      cy.visit(`/fyllut/${paperNoCoverPageStaticPdfFormPath}`);
      cy.defaultWaits();

      cy.clickIntroPageConfirmation();
      cy.clickStart();
      cy.findByRole('textbox', { name: 'Tekstfelt' }).type('test');
      cy.findByLabelText(TEXTS.statiske.attachment.ettersender).click();
      cy.clickNextStep();

      cy.findByRole('heading', { name: TEXTS.statiske.summaryPage.title }).should('exist');
      cy.findByRole('button', { name: TEXTS.grensesnitt.navigation.instructions }).click();

      cy.url().should('include', `/${paperNoCoverPageStaticPdfFormPath}/ingen-innsending`);
      cy.findByRole('button', { name: TEXTS.grensesnitt.downloadApplication }).click();

      cy.wait('@downloadApplication').then((interception) => {
        expect(JSON.parse(interception.request.body.submission).data.tekstfelt).to.eq('test');
        expect(interception.response?.statusCode).to.eq(200);
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > Type: Static PDF and Paper No Cover Page > allows filling and downloading through the static-pdf flow
    it('allows filling and downloading through the static-pdf flow', () => {
      cy.intercept('GET', `/fyllut/api/forms/${paperNoCoverPageStaticPdfFormPath}/static-pdfs`).as('getStaticPdf');
      cy.intercept('POST', `/fyllut/api/forms/${paperNoCoverPageStaticPdfFormPath}/static-pdfs/*`).as(
        'downloadStaticPdf',
      );
      cy.visit(`/fyllut/${paperNoCoverPageStaticPdfFormPath}/pdf`);
      cy.defaultWaits();
      cy.wait('@getStaticPdf');

      cy.findByRole('textbox', { name: /Fødselsnummer eller d-nummer/ }).type('22015614475');
      cy.findByRole('checkbox', { name: 'Vedlegg 1' }).click();
      cy.findByRole('link', { name: /Fortsett/ }).click();
      cy.findByRole('button', { name: TEXTS.grensesnitt.downloadApplication }).click();

      cy.wait('@downloadStaticPdf').then((interception) => {
        expect(interception.request.body?.user?.nationalIdentityNumber).to.eq('22015614475');
        expect(interception.response?.statusCode).to.eq(200);
        expect(interception.response?.body?.pdfBase64).to.be.a('string');
      });
    });
  });

  describe('Other', () => {
    // Playwright: packages/fyllut/playwright/e2e/submission-types/submission-types.spec.ts | Submission Type > preserves existing search params when choosing submission type
    it('Make sure the url is correct when you already have search params.', () => {
      cy.visit('/fyllut/submissiontypespaperdigital?lang=en');
      cy.defaultWaits();
      cy.findByRole('link', { name: /Send i posten|Send by post/ }).click();

      cy.url().should('include', 'fyllut/submissiontypespaperdigital?lang=en&sub=paper');
    });
  });
});
