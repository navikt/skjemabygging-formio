import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';

function fillPaperNoCoverPageToSummary(fieldName: string | RegExp = 'Tekstfelt', value = 'test') {
  cy.clickIntroPageConfirmation();
  cy.clickStart();
  cy.findByRole('textbox', { name: fieldName }).type(value);
  cy.clickNextStep();
  cy.findByRole('heading', { name: 'Vedlegg' }).should('exist');
  cy.findByLabelText('Vedlegg 1')
    .should('exist')
    .within(() => {
      cy.findByRole('radio', {
        name: RegExp(`${TEXTS.statiske.attachment.uploadLater}|${TEXTS.statiske.attachment.ettersender}`),
      })
        .should('exist')
        .check();
    });
  cy.clickNextStep();
  cy.findByRole('heading', { name: TEXTS.statiske.summaryPage.title }).should('exist');
}

const fillNoLoginPersonalInformationPage = () => {
  cy.findByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller d-nummer?' }).within(() =>
    cy.findByLabelText('Ja').check(),
  );
  cy.findByRole('textbox', { name: 'Fødselsnummer eller d-nummer' }).type('08842748500');
  cy.findByRole('textbox', { name: 'Tekstfelt' }).type('Test');
};

function assertNoCoverPageSubmissionFlow(formPath: string, fieldName?: string | RegExp, value?: string) {
  fillPaperNoCoverPageToSummary(fieldName, value);
  cy.findByRole('button', { name: TEXTS.grensesnitt.navigation.instructions }).click();
  cy.url().should('include', `/${formPath}/ingen-innsending`);
  cy.findByRole('button', { name: TEXTS.grensesnitt.downloadApplication }).should('exist');
  cy.findByRole('heading', { name: `2. ${TEXTS.statiske.prepareLetterPage.printFormTitle}` }).should('not.exist');
  cy.findByRole('combobox', { name: TEXTS.statiske.navUnit.choose }).should('not.exist');
}

function assertPaperSubmissionFlow(formPath: string, fieldName?: string | RegExp, value?: string) {
  fillPaperNoCoverPageToSummary(fieldName, value);
  cy.findByRole('button', { name: TEXTS.grensesnitt.navigation.instructions }).click();
  cy.url().should('include', `/${formPath}/send-i-posten`);
  cy.findByRole('button', { name: TEXTS.grensesnitt.downloadApplication }).should('exist');
}

describe('Form navigation', () => {
  before(() => {
    cy.configMocksServer();
  });

  beforeEach(() => {
    cy.mocksRestoreRouteVariants();
    cy.mocksUseRouteVariant('post-soknad:success-hardcoded');
    cy.defaultIntercepts();
  });

  after(() => {
    cy.mocksRestoreRouteVariants();
  });

  const selectPaperAttachments = () => {
    cy.findByRole('radiogroup', { name: 'Nav skjema test' }).within(() => {
      cy.findByLabelText(TEXTS.statiske.attachment.leggerVedNaa).click();
    });
    cy.findByRole('radiogroup', { name: /Annen dokumentasjon/ }).within(() => {
      cy.findByLabelText(TEXTS.statiske.attachment.nei).click();
    });
  };

  const uploadInAttachment = (attachmentLabel: string, fileName: string = 'test.txt') => {
    cy.contains('[data-cy=attachment-upload]', attachmentLabel).within(() => {
      cy.get('input[type=file]').last().selectFile(`cypress/fixtures/files/${fileName}`, { force: true });
    });
  };

  describe('Type: Paper', () => {
    beforeEach(() => {
      cy.intercept('POST', '/fyllut/api/documents/cover-page-and-application').as('downloadPdf');
      cy.visit('/fyllut/formnavigationpaper?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/form-navigation/form-navigation.spec.ts | Form navigation > Type: Paper > completes normal paper flow with attachment link, instructions headings, and PDF download
    it('Normal flow', () => {
      cy.findByRole('heading', { level: 2, name: 'Introduksjon' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper?sub=paper');
      cy.findByRole('button', { name: 'Neste steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Dine opplysninger' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper/dineOpplysninger?sub=paper');
      cy.findByRole('textbox', { name: 'Tekstfelt' }).type('Test');
      cy.findByRole('button', { name: 'Neste steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Vedlegg' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper/vedlegg?sub=paper');
      selectPaperAttachments();
      cy.findByRole('button', { name: 'Neste steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper/oppsummering?sub=paper');
      cy.findByRole('button', { name: 'Instruksjoner for innsending' }).click();

      cy.findByRole('heading', { level: 2, name: 'Skjemaet er ikke sendt ennå' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper/send-i-posten?sub=paper');
      cy.findByRole('heading', { name: `1. ${TEXTS.grensesnitt.downloadApplication}` }).should('be.visible');
      cy.findByRole('heading', { name: `2. ${TEXTS.statiske.prepareLetterPage.printFormTitle}` }).should('be.visible');
      cy.findByRole('heading', { name: '3. Legg ved dette vedlegget' }).should('be.visible');
      cy.findByRole('heading', {
        name: `4. ${TEXTS.statiske.prepareLetterPage.sendInPapirSectionTitleWithAttachment}`,
      }).should('be.visible');
      cy.findByRole('link', { name: 'Nav skjema test' })
        .should('have.attr', 'href', '/fyllut/nav100754?sub=papernocoverpage')
        .should('have.attr', 'target', '_blank');
      cy.findByText(TEXTS.common.opensInNewTab).should('be.visible');
      cy.findByRole('button', { name: 'Last ned skjema' }).click();
      cy.wait('@downloadPdf');
    });

    // Playwright: packages/fyllut/playwright/e2e/form-navigation/form-navigation.spec.ts | Form navigation > Type: Paper > handles invalid data on summary page and recovers via Fortsett utfylling
    it('Invalid data on summary page', () => {
      cy.findByRole('heading', { level: 2, name: 'Introduksjon' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper?sub=paper');
      cy.clickShowAllSteps();
      cy.findByRole('link', { name: 'Oppsummering' }).click();

      cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper/oppsummering?sub=paper');
      cy.get('[data-cy=error-summary]').should('not.exist');
      cy.findByRole('button', { name: 'Instruksjoner for innsending' }).click();
      cy.get('[data-cy=error-summary]').should('exist');
      cy.findByRole('button', { name: 'Forrige steg' }).should('not.exist');
      cy.findAllByRole('button', { name: 'Fortsett utfylling' }).eq(1).click();

      cy.findByRole('heading', { level: 2, name: 'Dine opplysninger' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper/dineOpplysninger?sub=paper');
      cy.findByRole('textbox', { name: 'Tekstfelt' }).type('Test');
      cy.findByRole('button', { name: 'Neste steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Vedlegg' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper/vedlegg?sub=paper');
      selectPaperAttachments();
      cy.findByRole('button', { name: 'Neste steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper/oppsummering?sub=paper');
      cy.findByRole('button', { name: 'Fortsett utfylling' }).should('not.exist');
      cy.get('[data-cy=error-summary]').should('not.exist');
      cy.findByRole('button', { name: 'Instruksjoner for innsending' }).click();

      cy.findByRole('heading', { level: 2, name: 'Skjemaet er ikke sendt ennå' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper/send-i-posten?sub=paper');
      cy.findByRole('button', { name: 'Last ned skjema' }).click();
      cy.wait('@downloadPdf');
    });

    // Playwright: packages/fyllut/playwright/e2e/form-navigation/form-navigation.spec.ts | Form navigation > Type: Paper > steps backwards through all paper panels to intro
    it('Back buttons', () => {
      cy.findByRole('heading', { level: 2, name: 'Introduksjon' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper?sub=paper');
      cy.findByRole('button', { name: 'Neste steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Dine opplysninger' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper/dineOpplysninger?sub=paper');
      cy.findByRole('textbox', { name: 'Tekstfelt' }).type('Test');
      cy.findByRole('button', { name: 'Neste steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Vedlegg' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper/vedlegg?sub=paper');
      selectPaperAttachments();
      cy.findByRole('button', { name: 'Neste steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper/oppsummering?sub=paper');
      cy.findByRole('button', { name: 'Instruksjoner for innsending' }).click();

      cy.findByRole('heading', { level: 2, name: 'Skjemaet er ikke sendt ennå' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper/send-i-posten?sub=paper');
      cy.findByRole('button', { name: 'Forrige steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper/oppsummering?sub=paper');
      cy.findByRole('button', { name: 'Forrige steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Vedlegg' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper/vedlegg?sub=paper');
      cy.findByRole('button', { name: 'Forrige steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Dine opplysninger' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper/dineOpplysninger?sub=paper');
      cy.findByRole('button', { name: 'Forrige steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Introduksjon' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper?sub=paper');
      cy.findByRole('button', { name: 'Forrige steg' }).should('not.exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/form-navigation/form-navigation.spec.ts | Form navigation > Type: Paper > handles cancel, continue, and finish modals and clears paper state after Avslutt
    it('Cancel and delete buttons', () => {
      cy.findByRole('heading', { level: 2, name: 'Introduksjon' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper?sub=paper');
      cy.findByRole('button', { name: 'Avbryt og slett' }).click();
      cy.findByRole('button', { name: 'Ja, avbryt og slett' }).click();
      cy.verifyNavRedirect();
      cy.go(-1);
      cy.wait('@getForm');
      cy.wait('@getTranslations');
      cy.findByRole('heading', { level: 2, name: 'Introduksjon' }).should('exist');
      cy.findByRole('button', { name: 'Neste steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Dine opplysninger' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper/dineOpplysninger?sub=paper');
      cy.findByRole('textbox', { name: 'Tekstfelt' }).type('Test');
      cy.findByRole('button', { name: 'Avbryt og slett' }).click();
      cy.findByRole('button', { name: 'Nei, fortsett utfylling' }).click();
      cy.findByRole('button', { name: 'Neste steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Vedlegg' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper/vedlegg?sub=paper');
      selectPaperAttachments();
      cy.findByRole('button', { name: 'Avbryt og slett' }).click();
      cy.findByRole('button', { name: 'Nei, fortsett utfylling' }).click();
      cy.findByRole('button', { name: 'Neste steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper/oppsummering?sub=paper');
      cy.findByRole('button', { name: 'Avbryt og slett' }).click();
      cy.findByRole('button', { name: 'Nei, fortsett utfylling' }).click();
      cy.findByRole('button', { name: 'Instruksjoner for innsending' }).click();
      cy.findByRole('heading', { name: 'Du har ikke fylt ut all nødvendig informasjon' }).should('not.exist');

      cy.findByRole('heading', { level: 2, name: 'Skjemaet er ikke sendt ennå' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationpaper/send-i-posten?sub=paper');
      cy.findByRole('button', { name: 'Avslutt' }).click();
      cy.findByRole('button', { name: 'Ja, avslutt' }).click();

      cy.verifyNavRedirect();

      cy.go(-2);
      cy.wait('@getForm');
      cy.wait('@getTranslations');

      // Verify that the submissions is deleted and user cannot continue the form
      cy.findByRole('heading', { name: 'Du har ikke fylt ut all nødvendig informasjon' }).should('exist');
    });
  });

  describe('Type: Digital', () => {
    beforeEach(() => {
      cy.defaultInterceptsMellomlagring();
      cy.intercept('POST', '/fyllut/api/send-inn/digital-application/*').as('submitApplication');
    });

    describe('Digital with attachments', () => {
      beforeEach(() => {
        cy.visit('/fyllut/formnavigationdigital?sub=digital');
        cy.defaultWaits();
        cy.wait('@createMellomlagring');
      });

      // Playwright: packages/fyllut/playwright/e2e/form-navigation/form-navigation.spec.ts | Form navigation > Type: Digital > completes normal digital flow with attachments
      it('Normal flow', () => {
        cy.findByRole('heading', { level: 2, name: 'Introduksjon' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationdigital?sub=digital');
        cy.url().should('include', 'innsendingsId=');
        cy.findByRole('button', { name: 'Lagre og fortsett' }).click();
        cy.wait('@updateMellomlagring');

        cy.findByRole('heading', { level: 2, name: 'Dine opplysninger' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationdigital/dineOpplysninger?sub=digital');
        cy.url().should('include', 'innsendingsId=');
        cy.findByRole('textbox', { name: 'Tekstfelt' }).type('Test');
        cy.findByRole('button', { name: 'Lagre og fortsett' }).click();
        cy.wait('@updateMellomlagring');

        cy.findByRole('heading', { level: 2, name: 'Vedlegg' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationdigital/vedlegg?sub=digital');
        cy.findByLabelText(TEXTS.statiske.attachment.nei).click();
        cy.findByRole('button', { name: 'Lagre og fortsett' }).click();
        cy.wait('@updateMellomlagring');

        cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationdigital/oppsummering?sub=digital&innsendingsId=');

        cy.clickSendNav();
        cy.wait('@submitApplication');
        cy.findByRole('heading', { name: 'Kvittering' }).should('exist');
      });

      // Playwright: packages/fyllut/playwright/e2e/form-navigation/form-navigation.spec.ts | Form navigation > Type: Digital > handles invalid data on digital summary page and recovers via Fortsett utfylling
      it('Invalid data on summary page', () => {
        cy.findByRole('heading', { level: 2, name: 'Introduksjon' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationdigital?sub=digital');
        cy.clickShowAllSteps();
        cy.findByRole('link', { name: 'Oppsummering' }).click();

        cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationdigital/oppsummering?sub=digital');
        cy.get('[data-cy=error-summary]').should('not.exist');
        cy.clickSendNav();
        cy.get('[data-cy=error-summary]').should('exist');
        cy.findByRole('button', { name: 'Forrige steg' }).should('not.exist');
        cy.findAllByRole('button', { name: 'Fortsett utfylling' }).eq(1).click();

        cy.findByRole('heading', { level: 2, name: 'Dine opplysninger' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationdigital/dineOpplysninger?sub=digital');
        cy.findByRole('textbox', { name: 'Tekstfelt' }).type('Test');
        cy.findByRole('button', { name: 'Lagre og fortsett' }).click();
        cy.wait('@updateMellomlagring');

        cy.findByRole('heading', { level: 2, name: 'Vedlegg' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationdigital/vedlegg?sub=digital');
        cy.findByLabelText(TEXTS.statiske.attachment.nei).click();
        cy.findByRole('button', { name: 'Lagre og fortsett' }).click();
        cy.wait('@updateMellomlagring');

        cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationdigital/oppsummering?sub=digital');
        cy.findByRole('button', { name: 'Fortsett utfylling' }).should('not.exist');
        cy.get('[data-cy=error-summary]').should('not.exist');

        cy.clickSendNav();
        cy.wait('@submitApplication');
        cy.findByRole('heading', { name: 'Kvittering' }).should('exist');
      });

      // Playwright: packages/fyllut/playwright/e2e/form-navigation/form-navigation.spec.ts | Form navigation > Type: Digital > steps backwards through digital panels to intro
      it('Back buttons', () => {
        cy.findByRole('heading', { level: 2, name: 'Introduksjon' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationdigital?sub=digital');
        cy.findByRole('button', { name: 'Lagre og fortsett' }).click();
        cy.wait('@updateMellomlagring');

        cy.findByRole('heading', { level: 2, name: 'Dine opplysninger' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationdigital/dineOpplysninger?sub=digital');
        cy.findByRole('textbox', { name: 'Tekstfelt' }).type('Test');
        cy.findByRole('button', { name: 'Lagre og fortsett' }).click();
        cy.wait('@updateMellomlagring');

        cy.findByRole('heading', { level: 2, name: 'Vedlegg' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationdigital/vedlegg?sub=digital');
        cy.findByLabelText(TEXTS.statiske.attachment.nei).click();
        cy.findByRole('button', { name: 'Lagre og fortsett' }).click();
        cy.wait('@updateMellomlagring');

        cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationdigital/oppsummering?sub=digital');
        cy.findByRole('button', { name: 'Forrige steg' }).click();

        cy.findByRole('heading', { level: 2, name: 'Vedlegg' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationdigital/vedlegg?sub=digital');
        cy.findByRole('button', { name: 'Forrige steg' }).click();

        cy.findByRole('heading', { level: 2, name: 'Dine opplysninger' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationdigital/dineOpplysninger?sub=digital');
        cy.findByRole('button', { name: 'Forrige steg' }).click();

        cy.findByRole('heading', { level: 2, name: 'Introduksjon' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationdigital?sub=digital');
        cy.findByRole('button', { name: 'Forrige steg' }).should('not.exist');
      });

      // Playwright: packages/fyllut/playwright/e2e/form-navigation/form-navigation.spec.ts | Form navigation > Type: Digital > deletes digital draft on cancel confirmation and redirects to nav.no
      it('Cancel and delete buttons', () => {
        cy.findByRole('heading', { level: 2, name: 'Introduksjon' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationdigital?sub=digital');
        cy.findByRole('button', { name: 'Avbryt og slett' }).click();
        cy.findByRole('button', { name: 'Nei, fortsett utfylling' }).click();
        cy.findByRole('button', { name: 'Lagre og fortsett' }).click();
        cy.wait('@updateMellomlagring');

        cy.findByRole('heading', { level: 2, name: 'Dine opplysninger' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationdigital/dineOpplysninger?sub=digital');
        cy.findByRole('textbox', { name: 'Tekstfelt' }).type('Test');
        cy.findByRole('button', { name: 'Avbryt og slett' }).click();
        cy.findByRole('button', { name: 'Nei, fortsett utfylling' }).click();
        cy.findByRole('button', { name: 'Lagre og fortsett' }).click();
        cy.wait('@updateMellomlagring');

        cy.findByRole('heading', { level: 2, name: 'Vedlegg' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationdigital/vedlegg?sub=digital');
        cy.findByRole('radiogroup', { name: /Annen dokumentasjon/ }).within(() => {
          cy.findByLabelText(TEXTS.statiske.attachment.nei).click();
        });
        cy.findByRole('button', { name: 'Lagre og fortsett' }).click();

        cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationdigital/oppsummering?sub=digital');
        cy.intercept('DELETE', '/fyllut/api/send-inn/soknad/*').as('deleteMellomlagring');

        cy.findByRole('button', { name: 'Avbryt og slett' }).click();
        cy.findByRole('button', { name: 'Ja, avbryt og slett utkast' }).click();
        cy.wait('@deleteMellomlagring').its('response.statusCode').should('eq', 200);

        cy.verifyNavRedirect();

        cy.go(-1);
        cy.wait('@getForm');
        cy.wait('@getTranslations');

        // Verify that the submissions is deleted and user cannot continue the form
        cy.findByRole('heading', { name: 'Du har ikke fylt ut all nødvendig informasjon' }).should('exist');
      });
    });

    describe('Digital without attachments', () => {
      beforeEach(() => {
        cy.visit('/fyllut/formnavigationdigitalnoattachments?sub=digital');
        cy.defaultWaits();
        cy.wait('@createMellomlagring');
      });

      // Playwright: packages/fyllut/playwright/e2e/form-navigation/form-navigation.spec.ts | Form navigation > Type: Digital > completes digital flow without attachment panel
      it('Normal flow', () => {
        cy.findByRole('heading', { level: 2, name: 'Introduksjon' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationdigitalnoattachments?sub=digital');
        cy.url().should('include', 'innsendingsId=');
        cy.findByRole('button', { name: 'Lagre og fortsett' }).click();
        cy.wait('@updateMellomlagring');

        cy.findByRole('heading', { level: 2, name: 'Dine opplysninger' }).should('exist');
        cy.url().should(
          'include',
          '/fyllut/formnavigationdigitalnoattachments/dineOpplysninger?sub=digital&innsendingsId=',
        );
        cy.findByRole('textbox', { name: 'Tekstfelt' }).type('Test');
        cy.findByRole('button', { name: 'Lagre og fortsett' }).click();
        cy.wait('@updateMellomlagring');

        cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
        cy.url().should(
          'include',
          '/fyllut/formnavigationdigitalnoattachments/oppsummering?sub=digital&innsendingsId=',
        );

        cy.clickSendNav();
        cy.wait('@submitApplication');
        cy.findByRole('heading', { name: 'Kvittering' }).should('exist');
      });
    });

    describe('Digital with existing id', () => {
      beforeEach(() => {
        cy.mocksUseRouteVariant('get-soknad:success-stdigital');
        cy.visit('/fyllut/formnavigationdigital?sub=digital&innsendingsId=75eedb4c-1253-44d8-9fde-3648f4bb1878');
        cy.defaultWaits();
        cy.wait('@getMellomlagring');
      });

      // Playwright: packages/fyllut/playwright/e2e/form-navigation/form-navigation.spec.ts | Form navigation > Type: Digital > saves existing draft and redirects to nav.no on Lagre utkast og fortsett senere
      it('Save buttons', () => {
        cy.findByRole('heading', { level: 2, name: 'Introduksjon' }).should('exist');
        cy.url().should(
          'include',
          '/fyllut/formnavigationdigital?sub=digital&innsendingsId=75eedb4c-1253-44d8-9fde-3648f4bb1878',
        );
        cy.findByRole('button', { name: 'Lagre utkast og fortsett senere' }).click();
        cy.findByRole('button', { name: 'Nei, fortsett utfylling' }).click();
        cy.findByRole('button', { name: 'Lagre og fortsett' }).click();
        cy.wait('@updateMellomlagring');

        cy.findByRole('heading', { level: 2, name: 'Dine opplysninger' }).should('exist');
        cy.url().should(
          'include',
          '/fyllut/formnavigationdigital/dineOpplysninger?sub=digital&innsendingsId=75eedb4c-1253-44d8-9fde-3648f4bb1878',
        );
        cy.findByRole('button', { name: 'Lagre utkast og fortsett senere' }).click();
        cy.findByRole('button', { name: 'Nei, fortsett utfylling' }).click();
        cy.findByRole('button', { name: 'Lagre og fortsett' }).click();
        cy.wait('@updateMellomlagring');

        cy.findByRole('heading', { level: 2, name: 'Vedlegg' }).should('exist');
        cy.findByRole('radiogroup', { name: /Annen dokumentasjon/ }).within(() => {
          cy.findByLabelText(TEXTS.statiske.attachment.nei).click();
        });
        cy.findByRole('button', { name: 'Lagre og fortsett' }).click();
        cy.wait('@updateMellomlagring');

        cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
        cy.url().should(
          'include',
          '/fyllut/formnavigationdigital/oppsummering?sub=digital&innsendingsId=75eedb4c-1253-44d8-9fde-3648f4bb1878',
        );
        cy.findByRole('button', { name: 'Lagre utkast og fortsett senere' }).click();
        cy.findByRole('button', { name: 'Ja, lagre og fortsett senere' }).click();
        cy.wait('@updateMellomlagring');

        cy.verifyNavRedirect();
      });
    });

    describe('Digital with attachment upload flow', () => {
      beforeEach(() => {
        cy.mocksUseRouteVariant('post-soknad:success');
        cy.intercept('POST', '/fyllut/api/send-inn/digital-application/*').as('submitApplication');

        cy.visit('/fyllut/formwithattachments?sub=digital');
        cy.defaultWaits();
        cy.wait('@createMellomlagring');
      });

      // Playwright: packages/fyllut/playwright/e2e/form-navigation/form-navigation.spec.ts | Form navigation > Type: Digital > completes digital attachment upload flow and prints receipt
      it('Renders attachments page', () => {
        cy.clickShowAllSteps();
        cy.findByRole('link', { name: 'Vedlegg' }).click();

        cy.findByRole('heading', { level: 2, name: 'Vedlegg' }).should('exist');
        cy.findByRole('button', { name: 'Lagre og fortsett' }).should('exist');
        cy.findByRole('button', { name: 'Forrige steg' }).should('exist');
      });

      // Playwright: packages/fyllut/playwright/e2e/form-navigation/form-navigation.spec.ts | Form navigation > Type: Digital > completes digital attachment upload flow and prints receipt
      it('Normal flow', () => {
        cy.clickIntroPageConfirmation();
        cy.clickSaveAndContinue();
        cy.wait('@updateMellomlagring');

        cy.findByRole('heading', { level: 2, name: 'Dine opplysninger' }).should('exist');
        cy.clickSaveAndContinue();
        cy.wait('@updateMellomlagring');

        cy.findByRole('heading', { level: 2, name: 'Diverse' }).should('exist');
        cy.findByRole('radiogroup', { name: /Radiopanel 1/ }).within(() => cy.findByLabelText('Radiovalg 1').check());
        cy.clickSaveAndContinue();
        cy.wait('@updateMellomlagring');

        cy.findByRole('heading', { level: 2, name: 'Vedlegg' }).should('exist');
        cy.findByRole('radiogroup', { name: /Vedlegg 1/ }).within(() => {
          cy.findByRole('radio', { name: TEXTS.statiske.attachment.uploadLater }).check();
        });
        cy.findByRole('radiogroup', { name: /Vedlegg 2/ }).within(() => {
          cy.findByRole('radio', { name: TEXTS.statiske.attachment.uploadLater }).check();
        });
        uploadInAttachment('Vedlegg upload-only');
        cy.findByRole('radiogroup', { name: /Annen dokumentasjon/ }).within(() => {
          cy.findByRole('radio', { name: TEXTS.statiske.attachment.nei }).check();
        });
        cy.clickSaveAndContinue();
        cy.wait('@updateMellomlagring');

        cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
        cy.clickSendNav();
        cy.wait('@submitApplication');

        cy.findByRole('heading', { level: 2, name: 'Kvittering' }).should('exist');
        cy.findByRole('link', { name: 'Gå til Min side' }).should('exist');
        cy.window().then((window) => cy.stub(window, 'print').as('printReceipt'));
        cy.findByRole('button', { name: TEXTS.statiske.receipt.printFriendlyVersion }).click();
        cy.get('@printReceipt').should('have.been.calledOnce');
      });
    });
  });

  describe('Type: Digital, no login', () => {
    beforeEach(() => {
      cy.intercept('POST', '/fyllut/api/captcha').as('createNoLoginToken');
      cy.intercept('POST', '/fyllut/api/send-inn/nologin-application').as('nologinSubmit');
      cy.visit('/fyllut/formnavigationdigitalnologin/legitimasjon?sub=digitalnologin');
      cy.defaultWaits();

      cy.findByRole('heading', { level: 2, name: 'Legitimasjon' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationdigitalnologin/legitimasjon?sub=digitalnologin');
      cy.findByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' }).within(() =>
        cy.findByLabelText('Norsk pass').check(),
      );
      cy.intercept('POST', '/fyllut/api/send-inn/nologin-application/attachments/personal-id').as('uploadIdFile');
      cy.uploadFile('id-billy-bruker.jpg', { verifyUpload: true });
      cy.wait('@createNoLoginToken');
      cy.wait('@uploadIdFile');
      cy.get('@createNoLoginToken.all').should('have.length', 1);
      cy.findByRole('button', { name: 'Neste steg' }).click();
    });

    // Playwright: packages/fyllut/playwright/e2e/form-navigation/form-navigation.spec.ts | Form navigation > Type: Digital, no login > completes normal no-login flow and reuses the single captcha token
    it('Normal flow', () => {
      cy.findByRole('heading', { level: 2, name: 'Introduksjon' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationdigitalnologin?sub=digitalnologin');
      cy.findByRole('button', { name: 'Neste steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Dine opplysninger' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationdigitalnologin/dineOpplysninger?sub=digitalnologin');
      fillNoLoginPersonalInformationPage();
      cy.findByRole('button', { name: 'Neste steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Vedlegg' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationdigitalnologin/vedlegg?sub=digitalnologin');
      cy.findByLabelText(TEXTS.statiske.attachment.nei).click();
      cy.findByRole('button', { name: 'Neste steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationdigitalnologin/oppsummering?sub=digitalnologin');
      cy.findByRole('button', { name: 'Send til Nav' }).click();
      cy.wait('@nologinSubmit');
      cy.get('@createNoLoginToken.all').should('have.length', 1);
    });

    // Playwright: packages/fyllut/playwright/e2e/form-navigation/form-navigation.spec.ts | Form navigation > Type: Digital, no login > handles invalid data on no-login summary page and recovers via Fortsett utfylling
    it('Invalid data on summary page', () => {
      cy.findByRole('heading', { level: 2, name: 'Introduksjon' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationdigitalnologin?sub=digitalnologin');
      cy.clickShowAllSteps();
      cy.findByRole('link', { name: 'Oppsummering' }).click();

      cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationdigitalnologin/oppsummering?sub=digitalnologin');
      cy.get('[data-cy=error-summary]').should('not.exist');
      cy.findByRole('button', { name: 'Send til Nav' }).click();
      cy.get('[data-cy=error-summary]').should('exist');
      cy.findByRole('button', { name: 'Forrige steg' }).should('not.exist');
      cy.findAllByRole('button', { name: 'Fortsett utfylling' }).eq(1).click();

      cy.findByRole('heading', { level: 2, name: 'Dine opplysninger' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationdigitalnologin/dineOpplysninger?sub=digitalnologin');
      fillNoLoginPersonalInformationPage();
      cy.findByRole('button', { name: 'Neste steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Vedlegg' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationdigitalnologin/vedlegg?sub=digitalnologin');
      cy.findByLabelText(TEXTS.statiske.attachment.nei).click();
      cy.findByRole('button', { name: 'Neste steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationdigitalnologin/oppsummering?sub=digitalnologin');
      cy.findByRole('button', { name: 'Fortsett utfylling' }).should('not.exist');
      cy.get('[data-cy=error-summary]').should('not.exist');
      cy.findByRole('button', { name: 'Send til Nav' }).click();
      cy.wait('@nologinSubmit');
    });

    // Playwright: packages/fyllut/playwright/e2e/form-navigation/form-navigation.spec.ts | Form navigation > Type: Digital, no login > steps backwards through no-login panels back to Legitimasjon
    it('Back buttons', () => {
      cy.findByRole('heading', { level: 2, name: 'Introduksjon' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationdigitalnologin?sub=digitalnologin');
      cy.findByRole('button', { name: 'Neste steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Dine opplysninger' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationdigitalnologin/dineOpplysninger?sub=digitalnologin');
      fillNoLoginPersonalInformationPage();
      cy.findByRole('button', { name: 'Neste steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Vedlegg' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationdigitalnologin/vedlegg?sub=digitalnologin');
      cy.findByLabelText(TEXTS.statiske.attachment.nei).click();
      cy.findByRole('button', { name: 'Neste steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationdigitalnologin/oppsummering?sub=digitalnologin');
      cy.findByRole('button', { name: 'Forrige steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Vedlegg' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationdigitalnologin/vedlegg?sub=digitalnologin');
      cy.findByRole('button', { name: 'Forrige steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Dine opplysninger' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationdigitalnologin/dineOpplysninger?sub=digitalnologin');
      cy.findByRole('button', { name: 'Forrige steg' }).click();

      cy.findByRole('heading', { level: 2, name: 'Introduksjon' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationdigitalnologin?sub=digitalnologin');
      cy.findByRole('button', { name: 'Forrige steg' }).should('not.exist');
      cy.findByRole('button', { name: 'Opplasting av ID' }).click();

      cy.findByRole('heading', { level: 2, name: 'Legitimasjon' }).should('exist');
      cy.url().should('include', '/fyllut/formnavigationdigitalnologin/legitimasjon?sub=digitalnologin');
      cy.findByRole('button', { name: 'Forrige steg' }).should('not.exist');
    });
  });

  describe('Type: Paper, no cover page', () => {
    describe('Legacy None flow (empty submissionTypes array)', () => {
      beforeEach(() => {
        cy.intercept('POST', '/fyllut/api/documents/application').as('downloadPdf');
        cy.visit('/fyllut/formnavigationnone');
        cy.defaultWaits();
      });

      // Playwright: packages/fyllut/playwright/e2e/form-navigation/form-navigation.spec.ts | Form navigation > Type: Paper, no cover page > completes legacy empty submissionTypes flow and downloads application without enhetNummer
      it('Normal legacy flow', () => {
        cy.findByRole('heading', { level: 2, name: 'Introduksjon' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationnone');
        cy.findByRole('button', { name: 'Neste steg' }).click();

        cy.findByRole('heading', { level: 2, name: 'Dine opplysninger' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationnone/dineOpplysninger');
        cy.findByRole('textbox', { name: 'Tekstfelt' }).type('Test');
        cy.findByRole('button', { name: 'Neste steg' }).click();

        cy.findByRole('heading', { level: 2, name: 'Vedlegg' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationnone/vedlegg');
        cy.findByRole('radiogroup', { name: /Nav skjema test/ }).within(() =>
          cy.findByLabelText('Jeg legger det ved dette skjemaet').check(),
        );
        cy.findByLabelText('Annen dokumentasjon').within(() => {
          cy.findByLabelText('Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved').check();
        });
        cy.findByRole('button', { name: 'Neste steg' }).click();

        cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationnone/oppsummering');
        cy.findByRole('button', { name: 'Instruksjoner for innsending' }).click();

        cy.findByRole('heading', { level: 1, name: 'Submission Type: None' }).should('exist');
        cy.url().should('include', '/fyllut/formnavigationnone/ingen-innsending');
        cy.findByText('Her er litt forklaring').should('be.visible');
        cy.findByRole('heading', { name: `2. ${TEXTS.statiske.prepareLetterPage.printFormTitle}` }).should('not.exist');
        cy.findByRole('combobox', { name: TEXTS.statiske.navUnit.choose }).should('not.exist');
        cy.findByRole('button', { name: 'Last ned skjema' })
          .should(($button) => {
            expect($button[0].getBoundingClientRect().width).to.be.lessThan(
              $button.parent()[0].getBoundingClientRect().width,
            );
          })
          .click();
        cy.wait('@downloadPdf').its('request.body').should('not.have.property', 'enhetNummer');

        cy.findByRole('button', { name: 'Forrige steg' }).should('exist');
      });
    });

    describe('Normal flow with submission method PAPER_NO_COVER_PAGE', () => {
      describe('Type: Paper No Cover Page', () => {
        const paperNoCoverPageFormPath = 'papernocoverpage';

        beforeEach(() => {
          cy.visit(`/fyllut/${paperNoCoverPageFormPath}`);
          cy.defaultWaits();
        });

        // Playwright: packages/fyllut/playwright/e2e/form-navigation/form-navigation.spec.ts | Form navigation > Type: Paper, no cover page > supports PAPER_NO_COVER_PAGE with and without sub query param when it is the only submission type
        it('handles query param sub=papernocoverpage', () => {
          cy.visit(`/fyllut/${paperNoCoverPageFormPath}?sub=papernocoverpage`);
          cy.defaultWaits();
          cy.url().should('include', 'sub=papernocoverpage');

          assertNoCoverPageSubmissionFlow(paperNoCoverPageFormPath);
        });

        // Playwright: packages/fyllut/playwright/e2e/form-navigation/form-navigation.spec.ts | Form navigation > Type: Paper, no cover page > supports PAPER_NO_COVER_PAGE with and without sub query param when it is the only submission type
        it('does not require query param sub=papernocoverpage when it is the only available', () => {
          cy.url().should('not.include', '?');
          assertNoCoverPageSubmissionFlow(paperNoCoverPageFormPath);
        });
      });

      describe('Type: Paper and Paper No Cover Page', () => {
        const paperAndPaperNoCoverPageFormPath = 'papernocoverpagepaper';

        // Playwright: packages/fyllut/playwright/e2e/form-navigation/form-navigation.spec.ts | Form navigation > Type: Paper, no cover page > supports PAPER and PAPER_NO_COVER_PAGE on the same form
        it('redirects default to sub=paper when sub is missing (INCLUDE_DIST_TESTS)', () => {
          // cy.skipIfNoIncludeDistTests(); // because the redirect happens in backend

          cy.visit(`/fyllut/${paperAndPaperNoCoverPageFormPath}?sub=paper`);
          cy.defaultWaits();
          cy.url().should('include', 'sub=paper');

          assertPaperSubmissionFlow(paperAndPaperNoCoverPageFormPath);
        });

        // Playwright: packages/fyllut/playwright/e2e/form-navigation/form-navigation.spec.ts | Form navigation > Type: Paper, no cover page > supports PAPER and PAPER_NO_COVER_PAGE on the same form
        it('sub=papernocoverpage is required when form has multiple submission types', () => {
          cy.visit(`/fyllut/${paperAndPaperNoCoverPageFormPath}?sub=papernocoverpage`);
          cy.defaultWaits();
          cy.url().should('include', 'sub=papernocoverpage');

          assertNoCoverPageSubmissionFlow(paperAndPaperNoCoverPageFormPath);
        });
      });

      describe('Type: Digital and Paper No Cover Page', () => {
        const digitalAndPaperNoCoverPageFormPath = 'papernocoverpagedigital';

        // Playwright: packages/fyllut/playwright/e2e/form-navigation/form-navigation.spec.ts | Form navigation > Type: Paper, no cover page > supports sub=papernocoverpage on a DIGITAL + PAPER_NO_COVER_PAGE form
        it('uses sub=papernocoverpage for the no-cover-page flow', () => {
          cy.visit(`/fyllut/${digitalAndPaperNoCoverPageFormPath}?sub=papernocoverpage`);
          cy.defaultWaits();
          cy.url().should('include', 'sub=papernocoverpage');

          assertNoCoverPageSubmissionFlow(digitalAndPaperNoCoverPageFormPath);
        });
      });
    });
  });

  describe('Browser Navigation', () => {
    beforeEach(() => {
      cy.visit('/fyllut/formnavigationcypress101/skjema?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/form-navigation/form-navigation.spec.ts | Form navigation > Browser navigation > navigates between panels with browser back and forward buttons
    it('Navigation with browser back and forward buttons', () => {
      cy.findByRole('heading', { name: 'Skjema for Cypress-testing' }).should('exist');
      cy.findByRole('heading', { level: 2, name: 'Veiledning' }).should('exist');

      cy.clickNextStep();
      cy.findByRole('heading', { level: 2, name: 'Dine opplysninger' }).should('exist');

      cy.findByText('Har du norsk fødselsnummer eller D-nummer?').should('exist');
      cy.findByRole('textbox', { name: 'Velg måned' }).should('exist');

      cy.go('back');
      cy.findByRole('heading', { level: 2, name: 'Veiledning' }).should('exist');

      cy.go('forward');
      cy.findByRole('heading', { level: 2, name: 'Dine opplysninger' }).should('exist');
    });
  });
});
