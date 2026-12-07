import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';

describe('Digital no login', () => {
  const verifyUploadOnlyAttachmentAndUpload = () => {
    cy.findByRole('radiogroup', { name: 'Vedlegg med ett valg' }).should('not.exist');
    cy.contains('[data-cy=attachment-upload]', 'Vedlegg med ett valg').within(() => {
      cy.findByRole('button', { name: TEXTS.statiske.uploadFile.selectFile }).should('exist');
    });
    cy.uploadFile();
  };

  before(() => {
    cy.configMocksServer();
  });

  beforeEach(() => {
    cy.mocksRestoreRouteVariants();
  });

  describe('Form with attachments', () => {
    beforeEach(() => {
      cy.defaultIntercepts();
      cy.visit('/fyllut/digitalnologinattachmentpanel');
      cy.defaultWaits();
      cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendDigitalNoLogin }).click();
      cy.findByLabelText(TEXTS.statiske.uploadId.norwegianPassport).click();
      cy.uploadFile('id-billy-bruker.jpg', { verifyUpload: true });
      cy.clickNextStep();
    });

    // Playwright: packages/fyllut/playwright/e2e/digitalnologin/digitalnologin.spec.ts | Digital no login > Form with attachments > navigates to attachment panel
    it('navigates to attachment panel', () => {
      cy.clickShowAllSteps();
      cy.findByRole('link', { name: 'Vedlegg' }).should('exist');

      cy.clickStart();
      cy.findByRole('heading', { name: 'Dine opplysninger' }).should('exist');
      cy.findByRole('textbox', { name: 'Tekstfelt' }).type('abc');
      cy.clickNextStep();
      cy.findByRole('heading', { name: 'Vedlegg' }).should('exist');
      cy.findByRole('radiogroup', {
        name: 'Informasjon om din næringsinntekt fra Norge eller utlandet',
      }).within(() => {
        cy.findByRole('radio', { name: TEXTS.statiske.attachment.uploadLater }).click();
      });
      verifyUploadOnlyAttachmentAndUpload();
      cy.findByRole('radiogroup', {
        name: 'Annen dokumentasjon Har du noen annen dokumentasjon du ønsker å legge ved?',
      }).within(() => {
        cy.findByRole('radio', { name: TEXTS.statiske.attachment.nei }).click();
      });
      cy.clickNextStep();
      cy.findByRole('heading', { name: 'Oppsummering' }).should('exist');
      cy.findByRole('heading', { level: 3, name: 'Vedlegg' })
        .parent()
        .parent()
        .within(() => {
          cy.findByText('Informasjon om din næringsinntekt fra Norge eller utlandet');
          cy.findByText(TEXTS.statiske.attachment.uploadLater);
          cy.findByText('Annen dokumentasjon');
          cy.findByText(TEXTS.statiske.attachment.nei);
        });

      cy.clickPreviousStep();
      cy.findByRole('heading', { name: 'Vedlegg' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/digitalnologin/digitalnologin.spec.ts | Digital no login > Form with attachments > navigates to attachment panel using the link in the form stepper
    it('navigates to attachment panel using the link in the form stepper', () => {
      cy.clickShowAllSteps();
      cy.findByRole('link', { name: 'Vedlegg' }).should('exist');
      cy.findByRole('link', { name: 'Vedlegg' }).click();
      cy.findByRole('heading', { level: 2, name: 'Vedlegg' }).should('exist');
      cy.findByRole('radiogroup', {
        name: 'Informasjon om din næringsinntekt fra Norge eller utlandet',
      }).within(() => {
        cy.findByRole('radio', { name: TEXTS.statiske.attachment.uploadLater }).click();
      });
      verifyUploadOnlyAttachmentAndUpload();
      cy.findByRole('radiogroup', {
        name: 'Annen dokumentasjon Har du noen annen dokumentasjon du ønsker å legge ved?',
      }).within(() => {
        cy.findByRole('radio', { name: TEXTS.statiske.attachment.nei }).click();
      });
      cy.clickNextStep();
      cy.findByRole('heading', { name: 'Oppsummering' }).should('exist');
      cy.findByRole('link', { name: 'Vedlegg' }).click();
      cy.findByRole('heading', { level: 2, name: 'Vedlegg' }).should('exist');
    });
  });

  describe('Form without attachments', () => {
    beforeEach(() => {
      cy.defaultIntercepts();
      cy.visit('/fyllut/digitalnologindigitalnologin');
      cy.defaultWaits();
      cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendDigitalNoLogin }).click();
    });

    // Playwright: packages/fyllut/playwright/e2e/digitalnologin/digitalnologin.spec.ts | Digital no login > Form without attachments > shows validation errors if no personal ID has been uploaded
    it('shows validation errors if no personal ID has been uploaded', () => {
      cy.findByRole('heading', { name: TEXTS.statiske.uploadId.title }).should('exist');
      cy.clickNextStep();
      cy.findByRole('radiogroup', { name: TEXTS.statiske.uploadId.label }).within(() => {
        cy.findByText(`Du må fylle ut: ${TEXTS.statiske.uploadId.label}`).should('be.visible');
      });
      cy.findByRole('link', { name: `Du må fylle ut: ${TEXTS.statiske.uploadId.label}` }).should('be.visible');
      cy.findByLabelText(TEXTS.statiske.uploadId.norwegianPassport).click();
      cy.findByRole('link', { name: `Du må fylle ut: ${TEXTS.statiske.uploadId.label}` }).should('not.exist');
      cy.clickNextStep();
      cy.findByRole('link', { name: TEXTS.statiske.uploadId.missingUploadError }).click();
      cy.findByRole('button', { name: TEXTS.statiske.uploadId.selectFileButton }).should('have.focus');
    });

    // Playwright: packages/fyllut/playwright/e2e/digitalnologin/digitalnologin.spec.ts | Digital no login > Form without attachments > lets you upload a file when selecting a type of personal ID
    it('lets you upload a file when selecting a type of personal ID', () => {
      cy.findByRole('heading', { name: TEXTS.statiske.uploadId.title }).should('exist');
      cy.findByRole('button', { name: TEXTS.statiske.uploadId.selectFileButton }).should('not.exist');
      cy.findByLabelText(TEXTS.statiske.uploadId.norwegianPassport).click();
      cy.findByText(TEXTS.statiske.uploadId.selectFileButton).should('exist').should('be.visible');

      cy.uploadFile('test.txt', { verifyUpload: true });

      cy.findByText('test.txt').should('exist');
      cy.findByText('0,01 MB').should('exist');

      cy.clickNextStep();
      cy.clickStart();
      cy.findByRole('heading', { name: 'Dine opplysninger' }).should('exist');
    });

    // Playwright: dropped (visual layout geometry check)
    it('keeps the file selection button the same size when an upload error appears', () => {
      cy.findByLabelText(TEXTS.statiske.uploadId.norwegianPassport).click();
      return cy.findByRole('button', { name: TEXTS.statiske.uploadId.selectFileButton }).then(($button) => {
        const { width, height } = $button[0].getBoundingClientRect();

        cy.clickNextStep();
        cy.findByRole('link', { name: TEXTS.statiske.uploadId.missingUploadError }).should('be.visible');
        cy.findByRole('button', { name: TEXTS.statiske.uploadId.selectFileButton }).should(($buttonWithError) => {
          const errorRect = $buttonWithError[0].getBoundingClientRect();
          expect(errorRect.width).to.equal(width);
          expect(errorRect.height).to.equal(height);
        });
        cy.get('[data-cy="upload-button-personal-id"]').within(() => {
          cy.findByRole('button', { name: TEXTS.statiske.uploadId.selectFileButton }).then(($currentButton) => {
            const buttonWidth = $currentButton[0].getBoundingClientRect().width;
            cy.findByText(TEXTS.statiske.uploadId.missingUploadError)
              .parent()
              .should(($alert) => {
                const alertWidth = $alert[0].getBoundingClientRect().width;
                expect(alertWidth).to.be.greaterThan(buttonWidth);
              });
            cy.findByText(TEXTS.statiske.uploadId.missingUploadError)
              .parent()
              .then(($alert) => {
                const alertBottom = $alert[0].getBoundingClientRect().bottom;
                cy.findByText(TEXTS.statiske.uploadId.readMoreHeader).should(($readMore) => {
                  const readMoreTop = $readMore[0].getBoundingClientRect().top;
                  expect(readMoreTop - alertBottom).to.be.within(0, 24);
                });
              });
          });
        });
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/digitalnologin/digitalnologin.spec.ts | Digital no login > Form without attachments > redirects user if ID upload returns 403
    it('redirect user if we get 403 from ID upload', () => {
      cy.mocksUseRouteVariant('upload-file:forbidden');

      cy.findByLabelText(TEXTS.statiske.uploadId.norwegianPassport).click();
      cy.findByText(TEXTS.statiske.uploadId.selectFileButton).should('exist').should('be.visible');

      cy.uploadFile();

      cy.findByRole('heading', { name: TEXTS.statiske.error.sessionExpired.title }).should('exist');
      cy.findByRole('link', { name: TEXTS.statiske.error.sessionExpired.buttonText }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/digitalnologin/digitalnologin.spec.ts | Digital no login > Form without attachments > does not navigate to attachment panel
    it('does not navigate to attachment panel', () => {
      cy.findByLabelText(TEXTS.statiske.uploadId.norwegianPassport).click();
      cy.uploadFile('id-billy-bruker.jpg', { verifyUpload: true });
      cy.clickNextStep();
      cy.clickShowAllSteps();
      cy.findByRole('link', { name: 'Dine opplysninger' }).should('exist');
      cy.findByRole('link', { name: 'Vedlegg' }).should('not.exist');

      cy.clickStart();
      cy.findByRole('heading', { name: 'Dine opplysninger' }).should('exist');
      cy.findByRole('textbox', { name: 'Tekstfelt' }).type('abc');
      cy.clickNextStep();
      cy.findByRole('heading', { name: 'Oppsummering' }).should('exist');
      cy.findAllByText('Vedlegg').should('have.length', 0);

      cy.clickPreviousStep();
      cy.findByRole('heading', { name: 'Dine opplysninger' }).should('exist');
    });

    describe('Deleting files', () => {
      beforeEach(() => {
        cy.findByLabelText(TEXTS.statiske.uploadId.norwegianPassport).click();
        cy.uploadFile('test.txt', { verifyUpload: true });
      });

      // Playwright: packages/fyllut/playwright/e2e/digitalnologin/digitalnologin.spec.ts | Digital no login > Deleting files > deletes a file when clicking the delete button
      it('deletes a file when clicking the delete button', () => {
        cy.findByText(TEXTS.statiske.uploadId.label).should('not.exist');
        cy.findByRole('button', { name: TEXTS.statiske.uploadId.selectFileButton }).should('not.exist');
        cy.findByText('test.txt').should('exist');
        cy.findByRole('button', { name: 'Slett filen' }).click();
        cy.findByText('test.txt').should('not.exist');
        cy.findByText(TEXTS.statiske.uploadId.label).should('exist');
        cy.findByText(TEXTS.statiske.uploadId.selectFileButton).should('exist').should('be.visible');
      });

      // Playwright: packages/fyllut/playwright/e2e/digitalnologin/digitalnologin.spec.ts | Digital no login > Deleting files > deletes files when clicking the cancel button
      it('deletes files when clicking the cancel button', () => {
        cy.intercept('DELETE', '/fyllut/api/send-inn/nologin-application').as('deleteAllFiles');
        cy.findByText(TEXTS.statiske.uploadId.label).should('not.exist');
        cy.findByRole('button', { name: TEXTS.statiske.uploadId.selectFileButton }).should('not.exist');
        cy.findByText('test.txt').should('exist');
        cy.findByRole('button', { name: TEXTS.grensesnitt.navigation.cancelAndDelete }).click();
        cy.findByRole('button', { name: TEXTS.grensesnitt.confirmDiscardPrompt.confirm }).click();
        cy.wait('@deleteAllFiles').its('response.statusCode').should('eq', 204);
      });
    });
  });

  describe('Captcha', () => {
    beforeEach(() => {
      cy.defaultIntercepts();
      cy.intercept({
        method: 'POST',
        url: '/fyllut/api/captcha',
      }).as('captchaRequest');

      cy.visit('/fyllut/digitalnologindigitalnologin');
      cy.defaultWaits();
      cy.findByRole('link', { name: TEXTS.grensesnitt.introPage.sendDigitalNoLogin }).click();
    });

    // Playwright: packages/fyllut/playwright/e2e/digitalnologin/digitalnologin.spec.ts | Digital no login > Captcha > prevents uploading files when the honey pot is filled
    it('prevents uploading files when the honey pot is filled', () => {
      cy.get('[data-cy=firstName]').type('Trym', { force: true });
      cy.findByLabelText(TEXTS.statiske.uploadId.norwegianPassport).click();
      cy.uploadFile();
      cy.findAllByText(TEXTS.statiske.uploadFile.uploadFileError).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/digitalnologin/digitalnologin.spec.ts | Digital no login > Captcha > allows uploading files after captcha is completed
    it('allows uploading files after captcha is completed', () => {
      cy.intercept('POST', '/fyllut/api/send-inn/nologin-application/attachments/personal-id').as('uploadIdFile');
      cy.findByLabelText(TEXTS.statiske.uploadId.norwegianPassport).click();
      cy.uploadFile('id-billy-bruker.jpg');
      cy.wait('@captchaRequest').its('response.statusCode').should('equal', 200);
      cy.wait('@uploadIdFile').its('response.statusCode').should('equal', 201);
      cy.findByText('id-billy-bruker.jpg').should('be.visible');
      cy.findByRole('button', { name: 'Slett filen' }).should('be.visible');
      cy.findAllByText(TEXTS.statiske.uploadFile.uploadFileError).should('not.exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/digitalnologin/digitalnologin.spec.ts | Digital no login > Captcha > reuses the token on second upload without invoking captcha again
    it('reuses the token on second upload without invoking captcha again', () => {
      const uploadTokens: unknown[] = [];
      cy.intercept('POST', '/fyllut/api/send-inn/nologin-application/attachments/personal-id', (request) => {
        uploadTokens.push(request.headers.nologintoken);
      }).as('uploadIdFile');
      cy.intercept('DELETE', '/fyllut/api/send-inn/nologin-application/attachments/personal-id/*').as('deleteIdFile');
      cy.findByLabelText(TEXTS.statiske.uploadId.norwegianPassport).click();
      cy.uploadFile('id-billy-bruker.jpg');
      cy.wait('@uploadIdFile').should(({ request, response }) => {
        expect(response?.statusCode).to.equal(201);
        expect(typeof request.headers.nologintoken).to.equal('string');
      });
      cy.get('@captchaRequest.all').should('have.length', 1);
      cy.findByRole('button', { name: 'Slett filen' }).click();
      cy.wait('@deleteIdFile').should(({ request, response }) => {
        expect(response?.statusCode).to.equal(204);
        expect(request.headers.nologintoken === uploadTokens[0]).to.equal(true);
      });
      cy.findByText('id-billy-bruker.jpg').should('not.exist');
      cy.uploadFile('small-file.txt');
      cy.wait('@uploadIdFile').should(({ request, response }) => {
        expect(response?.statusCode).to.equal(201);
        expect(uploadTokens.length).to.equal(2);
        expect(request.headers.nologintoken === uploadTokens[0]).to.equal(true);
      });
      cy.findByText('small-file.txt').should('be.visible');
      cy.findByRole('button', { name: 'Slett filen' }).should('be.visible');
      cy.get('@captchaRequest.all').should('have.length', 1);
    });
  });
});
