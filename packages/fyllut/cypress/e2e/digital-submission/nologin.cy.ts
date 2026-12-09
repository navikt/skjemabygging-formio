import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';
import { expect } from 'chai';

const assertPageHeader = (pageTitle: string) => {
  cy.findByRole('heading', { name: pageTitle, level: 2 })
    .should('be.visible')
    .then(($pageTitle) => {
      const pageTitleFontSize = $pageTitle.css('font-size');
      cy.findByRole('heading', { name: 'Uinnlogget søknad', level: 1 })
        .should('be.visible')
        .should(($heading) => {
          expect(parseFloat($heading.css('font-size'))).to.be.lessThan(parseFloat(pageTitleFontSize));
        });
    });
};

describe('Digital submission without user login', () => {
  before(() => {
    cy.configMocksServer();
  });

  beforeEach(() => {
    cy.mocksRestoreRouteVariants();
    cy.defaultIntercepts();
  });

  after(() => {
    cy.mocksRestoreRouteVariants();
  });

  describe('Submission of application', () => {
    beforeEach(() => {
      cy.visit('/fyllut/nologinsubmission');
      cy.defaultWaits();
      cy.findByRole('link', { name: 'Kan ikke logge inn' }).click();
      assertPageHeader(TEXTS.grensesnitt.introPage.noLogin);
      cy.findByRole('link', { name: 'Send digitalt uten å logge inn' }).click();
      assertPageHeader(TEXTS.statiske.uploadId.title);

      cy.findByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' }).within(() =>
        cy.findByLabelText('Norsk pass').check(),
      );
      cy.uploadFile('id-billy-bruker.jpg', { verifyUpload: true });
      cy.clickNextStep();
      assertPageHeader(TEXTS.grensesnitt.introPage.title);

      cy.clickIntroPageConfirmation();
      cy.clickNextStep();
      assertPageHeader('Veiledning');

      cy.clickNextStep();
      assertPageHeader('Dine opplysninger');
      cy.findByRole('textbox', { name: 'Fornavn' }).type('Ola');
      cy.findByRole('textbox', { name: 'Etternavn' }).type('Nordmann');

      cy.findByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller d-nummer?' }).within(() =>
        cy.findByLabelText('Ja').check(),
      );
      cy.findByRole('textbox', { name: 'Fødselsnummer eller d-nummer' }).type('08842748500');
      cy.clickNextStep();
      assertPageHeader('Utdanning');

      cy.findByRole('radiogroup', { name: 'Høyeste fullførte utdanning' }).within(() =>
        cy.findByLabelText('Annet').check(),
      );
      cy.clickNextStep();
      assertPageHeader(TEXTS.statiske.attachment.title);
    });

    // Playwright: packages/fyllut/playwright/e2e/nologin/nologin.spec.ts | Digital submission without user login > Submission of application > submits application successfully and renders nologin receipt
    it('should submit application successfully', () => {
      cy.mocksUseRouteVariant('post-nologin-soknad:success-tc02');

      cy.findByRole('radiogroup', { name: 'Vedlegg med masse greier Beskrivelse til vedlegget' }).within(() =>
        cy.findByLabelText(TEXTS.statiske.attachment.uploadLater).check(),
      );

      cy.findByRole('radiogroup', { name: 'Bekreftelse på utdanning' }).within(() =>
        cy.findByLabelText(TEXTS.statiske.attachment.uploadNow).check(),
      );

      cy.uploadFile('another-small-file.txt', { id: 'e3xh1d' });

      cy.findByLabelText('Annen dokumentasjon').within(() => {
        cy.findByLabelText(TEXTS.statiske.attachment.uploadNow).check();
      });
      cy.findByLabelText('Gi vedlegget et beskrivende navn').type('Vitnemål');
      cy.uploadFile('small-file.txt', { id: 'en5h1c' });

      cy.findByRole('button', { name: 'Legg til nytt vedlegg' }).click();
      cy.findByRole('textbox', { name: 'Gi vedlegget et beskrivende navn' }).type('Egenerklæring');
      cy.uploadFile('small-file.txt', { id: 'en5h1c-1' });

      cy.clickNextStep();
      assertPageHeader(TEXTS.statiske.summaryPage.title);

      cy.clickSendNav();
      cy.url({ timeout: 20000 }).should('include', '/kvittering');
      assertPageHeader(TEXTS.statiske.receipt.title);
      cy.findByRole('button', { name: TEXTS.statiske.receipt.printFriendlyVersion }).should('be.visible');
      cy.findByRole('link', { name: TEXTS.statiske.error.goToMyPage }).should('not.exist');
      cy.findByRole('button', { name: TEXTS.statiske.receipt.downloadLinkLabel, timeout: 20000 }).should('exist');
      cy.findByRole('button', { name: 'Vis alle steg' }).should('not.exist');
      cy.findByRole('button', { name: 'Skjul alle steg' }).should('not.exist');
      cy.window().then((window) => {
        expect(window.history.state.usr).not.to.have.property('pdfBase64');
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/nologin/nologin.spec.ts | Digital submission without user login > Submission of application > prevents further editing when navigating back after submission
    it('prevents further editing when navigating back after submission', () => {
      cy.findByRole('radiogroup', { name: 'Vedlegg med masse greier Beskrivelse til vedlegget' }).within(() =>
        cy.findByLabelText(TEXTS.statiske.attachment.uploadLater).check(),
      );

      cy.findByLabelText('Annen dokumentasjon').within(() =>
        cy.findByLabelText('Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved').check(),
      );

      cy.findByLabelText('Bekreftelse på utdanning').within(() =>
        cy.findByLabelText(TEXTS.statiske.attachment.uploadNow).check(),
      );
      cy.uploadFile('another-small-file.txt');
      cy.clickNextStep();

      cy.clickSendNav();

      cy.findByText(TEXTS.statiske.receipt.title).should('exist');
      cy.findByRole('button', { name: TEXTS.statiske.receipt.downloadLinkLabel }).should('exist');
      cy.contains('b', 'Vi har mottatt følgende dokumenter')
        .parents('section')
        .within(() => {
          cy.get('ul[role="list"]').find('li').should('have.length.at.least', 1);
          cy.contains('li', 'Uinnlogget søknad').should('exist');
          cy.contains('li', 'Norsk pass').should('exist');
        });
      cy.contains('b', TEXTS.statiske.receipt.mustSendLaterHeading)
        .parents('section')
        .within(() => {
          cy.get('ul[role="list"]').find('li').should('have.length.at.least', 1);
        });
      cy.get('.aksel-alert--success').should('not.exist');
      cy.get('.aksel-alert--warning').should('exist').and('be.visible');
      cy.findByRole('link', { name: 'nav.no/ettersende' })
        .should('have.attr', 'href', 'https://www.nav.no/ettersende')
        .should('have.attr', 'target', '_blank');

      cy.go('back');
      cy.findByText(TEXTS.statiske.error.alreadySubmitted).should('exist');
      cy.go('forward');
      cy.findByText(TEXTS.statiske.error.alreadySubmitted).should('exist');
    });
  });

  describe('Your information', () => {
    beforeEach(() => {
      cy.visit('/fyllut/nologin001/legitimasjon?sub=digitalnologin');
      cy.defaultWaits();

      cy.findByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' }).within(() =>
        cy.findByLabelText('Norsk pass').check(),
      );
      cy.uploadFile('id-billy-bruker.jpg', { verifyUpload: true });
      cy.clickNextStep();

      cy.clickIntroPageConfirmation();
      cy.clickNextStep();

      cy.findByRole('heading', { name: 'Dine opplysninger' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/nologin/nologin.spec.ts | Digital submission without user login > Your information > uses "your information" to identify user national identity number
    it('should use "your information" to identify user ssn', () => {
      cy.findByRole('textbox', { name: 'Fornavn' }).type('Ola');
      cy.findByRole('textbox', { name: 'Etternavn' }).type('Nordmann');
      cy.findByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller d-nummer?' }).within(() =>
        cy.findByLabelText('Ja').check(),
      );
      cy.findByRole('textbox', { name: 'Fødselsnummer eller d-nummer' }).type('08842748500');
      cy.clickNextStep();

      cy.findByRole('radiogroup', { name: 'Høyeste fullførte utdanning' }).within(() =>
        cy.findByLabelText('Videregående').check(),
      );
      cy.clickNextStep();

      cy.findByLabelText('Annen dokumentasjon').within(() =>
        cy.findByLabelText('Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved').check(),
      );
      cy.clickNextStep();

      cy.mocksUseRouteVariant('post-familie-pdf:success-tc06a');
      cy.mocksUseRouteVariant('post-nologin-soknad:success-tc06a');
      cy.clickSendNav();

      cy.findByRole('heading', { name: 'Kvittering' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/nologin/nologin.spec.ts | Digital submission without user login > Your information > supports user without national identity number
    it('should support user without ssn', () => {
      cy.findByRole('textbox', { name: 'Fornavn' }).type('Ola');
      cy.findByRole('textbox', { name: 'Etternavn' }).type('Nordmann');
      cy.findByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller d-nummer?' }).within(() =>
        cy.findByLabelText('Nei').check(),
      );
      cy.findByRole('textbox', { name: /Fødselsdato/ }).type('01.01.1980');
      cy.findByRole('radiogroup', { name: 'Bor du i Norge?' }).within(() => cy.findByLabelText('Ja').check());

      cy.findByRole('radiogroup', { name: 'Er kontaktadressen en vegadresse eller postboksadresse?' }).within(() =>
        cy.findByLabelText('Vegadresse').check(),
      );

      cy.findByRole('textbox', { name: 'Vegadresse' }).type('Testveien 1C');
      cy.findByRole('textbox', { name: 'Postnummer' }).type('1234');
      cy.findByRole('textbox', { name: 'Poststed' }).type('Plassen');
      cy.findByRole('textbox', { name: /^Gyldig fra/ }).type('18.02.2026');
      cy.clickNextStep();

      cy.findByRole('radiogroup', { name: 'Høyeste fullførte utdanning' }).within(() =>
        cy.findByLabelText('Videregående').check(),
      );
      cy.clickNextStep();

      cy.findByLabelText('Annen dokumentasjon').within(() =>
        cy.findByLabelText('Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved').check(),
      );
      cy.clickNextStep();

      cy.mocksUseRouteVariant('post-familie-pdf:success-tc06b');
      cy.mocksUseRouteVariant('post-nologin-soknad:success-tc06b');
      cy.clickSendNav();

      cy.findByRole('heading', { name: 'Kvittering' }).should('exist');
    });
  });

  // Playwright: packages/fyllut/playwright/e2e/nologin/nologin.spec.ts | Digital submission without user login > clears uploaded id when navigating back from id upload page
  it('should clear id when navigating back from id upload page', () => {
    cy.visit('/fyllut/nologinsubmission');
    cy.defaultWaits();
    cy.findByRole('link', { name: 'Kan ikke logge inn' }).click();
    cy.findByRole('link', { name: 'Send digitalt uten å logge inn' }).click();
    cy.findByRole('heading', { name: 'Legitimasjon' }).should('exist');

    cy.findByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' }).within(() =>
      cy.findByLabelText('Norsk pass').check(),
    );
    cy.uploadFile('id-billy-bruker.jpg', { verifyUpload: true });
    cy.findByRole('button', { name: 'Slett filen' }).should('exist');
    cy.go('back');

    // have to choose the submission type again since the state is reset when going back
    cy.findByRole('link', { name: 'Kan ikke logge inn' }).click();
    cy.findByRole('link', { name: 'Send digitalt uten å logge inn' }).click();
    cy.findByRole('heading', { name: 'Legitimasjon' }).should('exist');
    cy.findByRole('button', { name: 'Slett filen' }).should('not.exist');

    cy.clickNextStep();
    cy.findByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' }).within(() => {
      cy.findByText(`Du må fylle ut: ${TEXTS.statiske.uploadId.label}`).should('exist');
    });
  });

  // Playwright: packages/fyllut/playwright/e2e/nologin/nologin.spec.ts | Digital submission without user login > redirects to id upload page on direct visit to a later step
  it('should redirect to id upload page on initial render of page', () => {
    cy.skipIfNoIncludeDistTests();

    cy.visit('/fyllut/nologinsubmission/utdanning?sub=digitalnologin'); // <-- Directly visiting a later step in the form
    cy.defaultWaits();
    cy.url().should('include', '/fyllut/nologinsubmission/legitimasjon?sub=digitalnologin');
    cy.findByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' }).should('exist');
  });

  describe('Nologin service unavailable', () => {
    beforeEach(() => {
      cy.visit('/fyllut/nologinsubmission/legitimasjon?sub=digitalnologin');
      cy.defaultWaits();
      cy.findByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' }).within(() =>
        cy.findByLabelText('Norsk pass').check(),
      );
    });

    // Playwright: packages/fyllut/playwright/e2e/nologin/nologin.spec.ts | Digital submission without user login > Nologin service unavailable > shows service unavailable error when id upload fails
    it('shows service unavailable error when upload fails due to service unavailability', () => {
      cy.mocksUseRouteVariant('upload-file:service-unavailable');
      cy.intercept('POST', '/fyllut/api/send-inn/nologin-application/attachments/personal-id').as('uploadId');
      cy.uploadFile('id-billy-bruker.jpg');
      cy.wait('@uploadId');
      cy.findByText(TEXTS.statiske.nologin.temporarilyUnavailable).shouldBeVisible();
      cy.clickNextStep();
      cy.findByRole('link', { name: TEXTS.statiske.uploadId.missingUploadError }).shouldBeVisible();
    });

    // Playwright: packages/fyllut/playwright/e2e/nologin/nologin.spec.ts | Digital submission without user login > Nologin service unavailable > shows service unavailable error when submission fails
    it('shows service unavailable error when submission fails due to service unavailability', () => {
      cy.mocksUseRouteVariant('post-nologin-soknad:service-unavailable');
      cy.uploadFile('id-billy-bruker.jpg', { verifyUpload: true });
      cy.clickNextStep();
      cy.clickIntroPageConfirmation();
      cy.clickNextStep();
      cy.clickShowAllSteps();
      cy.findByRole('link', { name: 'Dine opplysninger' }).click();
      cy.findByRole('heading', { name: /Dine opplysninger/ }).should('exist');
      cy.findByRole('textbox', { name: 'Fornavn' }).type('Ola');
      cy.findByRole('textbox', { name: 'Etternavn' }).type('Nordmann');

      cy.findByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller d-nummer?' }).within(() =>
        cy.findByLabelText('Ja').check(),
      );
      cy.findByRole('textbox', { name: 'Fødselsnummer eller d-nummer' }).type('08842748500');
      cy.clickNextStep();

      cy.findByRole('radiogroup', { name: 'Høyeste fullførte utdanning' }).within(() =>
        cy.findByLabelText('Videregående').check(),
      );
      cy.clickNextStep();
      cy.findByRole('link', { name: 'Vedlegg' }).click();
      cy.findByRole('radiogroup', { name: 'Vedlegg med masse greier Beskrivelse til vedlegget' }).within(() =>
        cy.findByLabelText(TEXTS.statiske.attachment.uploadLater).check(),
      );
      cy.findByRole('radiogroup', {
        name: 'Annen dokumentasjon Har du noen annen dokumentasjon du ønsker å legge ved?',
      }).within(() => {
        cy.findByLabelText(TEXTS.statiske.attachment.nei).check();
      });
      cy.clickNextStep();

      cy.findByRole('heading', { name: /Oppsummering/ }).should('exist');
      cy.clickSendNav();
      cy.findByText(TEXTS.statiske.nologin.temporarilyUnavailable).shouldBeVisible();
    });
  });

  describe('Attachments', () => {
    beforeEach(() => {
      cy.visit('/fyllut/nologinsubmission/legitimasjon?sub=digitalnologin');
      cy.defaultWaits();
      cy.findByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' }).within(() =>
        cy.findByLabelText('Norsk pass').check(),
      );

      cy.uploadFile('id-billy-bruker.jpg', { verifyUpload: true });
      cy.clickNextStep();
      cy.clickIntroPageConfirmation();
      cy.clickNextStep();
      cy.clickShowAllSteps();
      cy.findByRole('link', { name: 'Vedlegg' }).click();
    });

    describe('Summary page', () => {
      // Playwright: packages/fyllut/playwright/e2e/nologin/nologin.spec.ts | Digital submission without user login > Attachments > shows titles, value and deadline for attachments with no uploads on summary
      it('shows titles, value and deadline for attachments with no uploads', () => {
        cy.findByRole('radiogroup', { name: 'Vedlegg med masse greier Beskrivelse til vedlegget' }).within(() =>
          cy.findByLabelText(TEXTS.statiske.attachment.uploadLater).check(),
        );
        cy.findByRole('radiogroup', {
          name: 'Annen dokumentasjon Har du noen annen dokumentasjon du ønsker å legge ved?',
        }).within(() => {
          cy.findByLabelText(TEXTS.statiske.attachment.nei).check();
        });
        cy.clickNextStep();
        cy.get('.aksel-form-summary')
          .eq(4)
          .within(() => {
            cy.findByRole('heading', { name: 'Vedlegg' }).should('exist');
            cy.findByText('Vedlegg med masse greier').should('exist');
            cy.findByText(TEXTS.statiske.attachment.uploadLater).should('exist');
            cy.findByText('Bekreftelse på utdanning').should('not.exist');
            cy.findByText(
              'Hvis vi ikke har mottatt dette vedlegget innen 14 dager blir saken behandlet med de opplysningene som foreligger.',
            ).should('exist');
            cy.findByText('Annen dokumentasjon').should('exist');
            cy.findByText(TEXTS.statiske.attachment.nei).should('exist');
          });
      });

      // Playwright: packages/fyllut/playwright/e2e/nologin/nologin.spec.ts | Digital submission without user login > Attachments > shows file names and titles for attachments with uploads on summary
      it('shows file names and titles for attachments with uploads', () => {
        cy.findByRole('radiogroup', { name: 'Vedlegg med masse greier Beskrivelse til vedlegget' }).within(() =>
          cy.findByLabelText(TEXTS.statiske.attachment.uploadNow).check(),
        );
        cy.uploadFile('id-billy-bruker.jpg');
        cy.findByRole('radiogroup', {
          name: 'Annen dokumentasjon Har du noen annen dokumentasjon du ønsker å legge ved?',
        }).within(() => {
          cy.findByLabelText(TEXTS.statiske.attachment.uploadNow).check();
        });

        cy.findByRole('textbox', { name: 'Gi vedlegget et beskrivende navn' }).type('Vitnemål');
        cy.findByRole('button', { name: 'Velg fil' }).click();
        cy.uploadFile('small-file.txt', { id: 'en5h1c' });
        cy.findByRole('button', { name: 'Legg til nytt vedlegg' }).click();
        cy.findByRole('textbox', { name: 'Gi vedlegget et beskrivende navn' }).type('Egenerklæring');
        cy.uploadFile('another-small-file.txt', { id: 'en5h1c-1' });
        cy.clickNextStep();

        cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
        cy.findByRole('heading', { level: 3, name: 'Vedlegg' })
          .should('exist')
          .closest('[data-cy=form-summary-panel]')
          .within(() => {
            cy.findByText('Vedlegg med masse greier').should('exist');
            cy.findByText(TEXTS.statiske.attachment.uploadNow).should('not.exist');
            cy.findByText(
              'Hvis vi ikke har mottatt dette vedlegget innen 14 dager blir saken behandlet med de opplysningene som foreligger.',
            ).should('not.exist');
            cy.findByText('Annen dokumentasjon').should('exist');
            cy.findByText('Vitnemål').should('exist');
            cy.findByText('Egenerklæring').should('exist');
            cy.findByText('id-billy-bruker.jpg').should('exist');
            cy.findByText('small-file.txt').should('exist');
            cy.findByText('another-small-file.txt').should('exist');
          });
      });
    });

    describe('Validation', () => {
      // Playwright: packages/fyllut/playwright/e2e/nologin/nologin.spec.ts | Digital submission without user login > Attachments > validates that all required attachment fields are filled
      it('validates that all required fields are filled', () => {
        cy.clickNextStep();
        cy.get('[data-cy=error-summary]').should('exist');
        cy.get('[data-cy=error-summary]').within(() => {
          cy.findAllByRole('link').should('have.length', 2);
          cy.findByRole('link', { name: 'Du må fylle ut: Vedlegg med masse greier' }).should('exist');
          cy.findByRole('link', { name: 'Du må fylle ut: Annen dokumentasjon' }).should('exist');
        });

        cy.findByRole('link', { name: 'Oppsummering' }).click();
        cy.findByRole('heading', { name: 'VedleggOpplysninger mangler' }).should('exist');
        cy.findByRole('link', { name: 'Vedlegg' }).click();

        cy.findByRole('radiogroup', { name: 'Vedlegg med masse greier Beskrivelse til vedlegget' }).within(() =>
          cy.findByLabelText(TEXTS.statiske.attachment.uploadLater).check(),
        );
        cy.findByRole('radiogroup', {
          name: 'Annen dokumentasjon Har du noen annen dokumentasjon du ønsker å legge ved?',
        }).within(() => {
          cy.findByLabelText(TEXTS.statiske.attachment.nei).check();
        });

        cy.clickNextStep();
        cy.findByRole('heading', { name: 'VedleggOpplysninger mangler' }).should('not.exist');
        cy.findByRole('heading', { name: 'Vedlegg' }).should('exist');
      });

      // Playwright: packages/fyllut/playwright/e2e/nologin/nologin.spec.ts | Digital submission without user login > Attachments > validates that files are uploaded for default attachment
      it('validates that files are uploaded for attachment', () => {
        cy.findByRole('radiogroup', { name: 'Vedlegg med masse greier Beskrivelse til vedlegget' }).within(() =>
          cy.findByLabelText(TEXTS.statiske.attachment.uploadNow).check(),
        );
        cy.findByRole('radiogroup', {
          name: 'Annen dokumentasjon Har du noen annen dokumentasjon du ønsker å legge ved?',
        }).within(() => {
          cy.findByLabelText(TEXTS.statiske.attachment.nei).check();
        });

        cy.clickNextStep();
        cy.get('[data-cy=error-summary]').should('exist');
        cy.get('[data-cy=error-summary]').within(() => {
          cy.findAllByRole('link').should('have.length', 1);
          cy.findByRole('link', { name: 'Du må laste opp fil: Vedlegg med masse greier' }).should('exist');
        });
        cy.findByRole('link', { name: 'Oppsummering' }).click();
        cy.findByRole('heading', { name: 'VedleggOpplysninger mangler' }).should('exist');
        cy.findByRole('link', { name: 'Vedlegg' }).click();

        cy.uploadFile('small-file.txt', { id: 'eyobqqf' });
        cy.clickNextStep();
        cy.findByRole('heading', { name: 'VedleggOpplysninger mangler' }).should('not.exist');
        cy.findByRole('heading', { name: 'Vedlegg' }).should('exist');
      });

      // Playwright: packages/fyllut/playwright/e2e/nologin/nologin.spec.ts | Digital submission without user login > Attachments > validates that files and titles are provided for other attachment
      it('validates that files are uploaded for other attachment', () => {
        cy.findByRole('radiogroup', { name: 'Vedlegg med masse greier Beskrivelse til vedlegget' }).within(() =>
          cy.findByLabelText(TEXTS.statiske.attachment.uploadLater).check(),
        );
        cy.findByRole('radiogroup', {
          name: 'Annen dokumentasjon Har du noen annen dokumentasjon du ønsker å legge ved?',
        }).within(() => {
          cy.findByLabelText(TEXTS.statiske.attachment.uploadNow).check();
        });
        cy.clickNextStep();
        cy.get('[data-cy=error-summary]').should('exist');
        cy.get('[data-cy=error-summary]').within(() => {
          cy.findAllByRole('link').should('have.length', 2);
          cy.findByRole('link', { name: 'Du må laste opp fil: Annen dokumentasjon' }).should('exist');
          cy.findByRole('link', { name: 'Du må fylle ut: Gi vedlegget et beskrivende navn' }).should('exist');
        });
        cy.findByRole('link', { name: 'Oppsummering' }).click();
        cy.findByRole('heading', { name: 'VedleggOpplysninger mangler' }).should('exist');
        cy.findByRole('link', { name: 'Vedlegg' }).click();

        cy.clickNextStep();
        cy.findByRole('button', { name: 'Velg fil' }).click();
        cy.get('[data-cy=error-summary]').should('exist');
        cy.get('[data-cy=error-summary]').within(() => {
          cy.findAllByRole('link').should('have.length', 2);
          cy.findByRole('link', { name: 'Du må fylle ut: Gi vedlegget et beskrivende navn' }).should('exist');
        });
        cy.findByRole('textbox', { name: 'Gi vedlegget et beskrivende navn' }).type('Vitnemål');
        cy.get('[data-cy=error-summary]').within(() => {
          cy.findAllByRole('link').should('have.length', 1);
          cy.findByRole('link', { name: 'Du må laste opp fil: Annen dokumentasjon' }).should('exist');
        });
        cy.findByRole('button', { name: 'Velg fil' }).click();
        cy.uploadFile('small-file.txt', { id: 'en5h1c' });
        cy.findByRole('button', { name: 'Legg til nytt vedlegg' }).click();
        cy.findByRole('textbox', { name: 'Gi vedlegget et beskrivende navn' }).type('Egenerklæring');
        cy.uploadFile('small-file.txt', { id: 'en5h1c-1' });
        cy.clickNextStep();
        cy.findByRole('heading', { name: 'VedleggOpplysninger mangler' }).should('not.exist');
        cy.findByRole('heading', { name: 'Vedlegg' }).should('exist');
      });
    });
  });

  describe('Attachment in PDF', () => {
    beforeEach(() => {
      cy.visit('/fyllut/nologinsubmission/legitimasjon?sub=digitalnologin');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/nologin/nologin.spec.ts | Digital submission without user login > Attachment in PDF > includes signature and lists attachments in pdf and submits application
    it('includes signature and lists attachments in pdf, and submits application', () => {
      cy.mocksUseRouteVariant('post-familie-pdf:success-tc01');
      cy.mocksUseRouteVariant('post-nologin-soknad:success-tc01');

      cy.findByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' }).within(() =>
        cy.findByLabelText('Norsk pass').check(),
      );
      cy.uploadFile('id-billy-bruker.jpg', { verifyUpload: true });
      cy.clickNextStep();

      // standard fill start
      cy.clickIntroPageConfirmation();
      cy.clickNextStep();
      cy.findByRole('heading', { name: 'Veiledning' }).should('exist');

      cy.clickNextStep();
      cy.findByRole('heading', { name: /Dine opplysninger/ }).should('exist');
      cy.findByRole('textbox', { name: 'Fornavn' }).type('Ola');
      cy.findByRole('textbox', { name: 'Etternavn' }).type('Nordmann');

      cy.findByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller d-nummer?' }).within(() =>
        cy.findByLabelText('Ja').check(),
      );
      cy.findByRole('textbox', { name: 'Fødselsnummer eller d-nummer' }).type('08842748500');
      cy.clickNextStep();

      cy.findByRole('radiogroup', { name: 'Høyeste fullførte utdanning' }).within(() =>
        cy.findByLabelText('Annet').check(),
      );
      cy.clickNextStep();
      // standard fill end

      cy.findByRole('radiogroup', { name: 'Vedlegg med masse greier Beskrivelse til vedlegget' }).within(() =>
        cy.findByLabelText('Jeg har levert denne dokumentasjonen tidligere').check(),
      );
      cy.findByRole('textbox', { name: 'Tilleggsinfo 3' }).type('Ble levert i fjor');

      cy.findByRole('radiogroup', { name: 'Bekreftelse på utdanning' }).within(() =>
        cy.findByLabelText(TEXTS.statiske.attachment.uploadNow).check(),
      );
      cy.uploadFile('another-small-file.txt', { id: 'e3xh1d' });

      cy.findByLabelText('Annen dokumentasjon').within(() =>
        cy.findByLabelText('Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved').check(),
      );
      cy.clickNextStep();
      cy.clickSendNav();
      cy.url({ timeout: 20000 }).should('include', '/kvittering');
      cy.findByRole('button', { name: TEXTS.statiske.receipt.downloadLinkLabel, timeout: 20000 }).should('exist');
      cy.contains('b', 'Vi har mottatt følgende dokumenter')
        .parents('section')
        .within(() => {
          cy.get('ul[role="list"]').find('li').should('have.length.at.least', 1);
          cy.contains('li', 'Uinnlogget søknad').should('exist');
          cy.contains('li', 'Norsk pass').should('exist');
          cy.contains('li', 'Bekreftelse på utdanning').should('exist');
        });
      cy.get('.aksel-alert--success').should('exist').and('be.visible');
      cy.get('.aksel-alert--warning').should('not.exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/nologin/nologin.spec.ts | Digital submission without user login > Attachment in PDF > does not include file for attachment that was hidden by condition after upload
    it('does not include file for attachment that was hidden by condition after upload', () => {
      cy.mocksUseRouteVariant('post-familie-pdf:success');
      cy.mocksUseRouteVariant('post-nologin-soknad:success-tc05');

      cy.findByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' }).within(() =>
        cy.findByLabelText('Norsk pass').check(),
      );
      cy.uploadFile('id-billy-bruker.jpg', { verifyUpload: true });
      cy.clickNextStep();

      // standard fill start
      cy.clickIntroPageConfirmation();
      cy.clickNextStep();
      cy.findByRole('heading', { name: 'Veiledning' }).should('exist');

      cy.clickNextStep();
      cy.findByRole('heading', { name: /Dine opplysninger/ }).should('exist');
      cy.findByRole('textbox', { name: 'Fornavn' }).type('Ola');
      cy.findByRole('textbox', { name: 'Etternavn' }).type('Nordmann');

      cy.findByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller d-nummer?' }).within(() =>
        cy.findByLabelText('Ja').check(),
      );
      cy.findByRole('textbox', { name: 'Fødselsnummer eller d-nummer' }).type('08842748500');
      cy.clickNextStep();

      cy.findByRole('radiogroup', { name: 'Høyeste fullførte utdanning' }).within(() =>
        cy.findByLabelText('Annet').check(),
      );
      cy.clickNextStep();

      cy.findByRole('radiogroup', { name: 'Vedlegg med masse greier Beskrivelse til vedlegget' }).within(() =>
        cy.findByLabelText('Jeg har levert denne dokumentasjonen tidligere').check(),
      );
      cy.findByRole('textbox', { name: 'Tilleggsinfo 3' }).type('Ble levert i fjor');

      cy.findByRole('radiogroup', { name: 'Bekreftelse på utdanning' }).within(() =>
        cy.findByLabelText(TEXTS.statiske.attachment.uploadNow).check(),
      );
      cy.uploadFile('another-small-file.txt', { id: 'e3xh1d' });

      cy.findByLabelText('Annen dokumentasjon').within(() =>
        cy.findByLabelText('Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved').check(),
      );

      cy.clickShowAllSteps();
      cy.findByRole('link', { name: 'Utdanning' }).click();

      cy.findByRole('radiogroup', { name: 'Høyeste fullførte utdanning' }).within(() =>
        cy.findByLabelText('Grunnskole').check(),
      );
      cy.clickNextStep();

      cy.findByText('Bekreftelse på utdanning').should('not.exist');

      cy.clickNextStep();
      cy.clickSendNav();
      cy.url({ timeout: 20000 }).should('include', '/kvittering');
      cy.findByRole('button', { name: TEXTS.statiske.receipt.downloadLinkLabel, timeout: 20000 }).should('exist');
      cy.contains('b', 'Vi har mottatt følgende dokumenter')
        .parents('section')
        .within(() => {
          cy.get('ul[role="list"]').find('li').should('have.length.at.least', 1);
          cy.contains('li', 'Uinnlogget søknad').should('exist');
          cy.contains('li', 'Norsk pass').should('exist');
          cy.contains('li', 'Bekreftelse på utdanning').should('not.exist');
        });
      cy.get('.aksel-alert--success').should('exist').and('be.visible');
      cy.get('.aksel-alert--warning').should('not.exist');
    });
  });

  describe('Session expired flow', () => {
    // Playwright: packages/fyllut/playwright/e2e/nologin/nologin.spec.ts | Digital submission without user login > Session expired flow > redirects user to session expired page after one hour
    it('should redirect user to session expired page', () => {
      cy.visit('/fyllut/nologinsubmission/legitimasjon?sub=digitalnologin');
      cy.defaultWaits();
      cy.findByRole('heading', { name: 'Legitimasjon' }).should('exist');

      cy.findByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' }).within(() =>
        cy.findByLabelText('Norsk pass').check(),
      );
      cy.clock(Date.now());
      cy.uploadFile('id-billy-bruker.jpg', { verifyUpload: true });
      cy.clickNextStep();

      cy.tick(3660000); // Move time forward by 1 hour and 1 minute (in ms)
      cy.findByRole('heading', { name: TEXTS.statiske.error.sessionExpired.title }).should('exist');
      cy.findByRole('link', { name: TEXTS.statiske.error.sessionExpired.buttonText }).click(); // start over

      cy.url().should('match', /.*\/fyllut\/nologinsubmission$/);
      cy.findByRole('link', { name: 'Send digitalt' }).should('exist');
      cy.findByRole('link', { name: 'Kan ikke logge inn' }).should('exist');
    });
  });
});
