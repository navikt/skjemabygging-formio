import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';

// TODO: Revisit these tests and migrate them to Playwright manually in a separate follow-up.
describe('Digital submission with attachments uploaded in Fyllut', () => {
  const getUploadOnlyAttachment = () => cy.contains('[data-cy=attachment-upload]', 'Vedlegg upload-only');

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

  describe('Form with attachments', () => {
    beforeEach(() => {
      cy.visit('/fyllut/formwithattachments?sub=digital');
      cy.defaultWaits();

      cy.clickIntroPageConfirmation();
      cy.clickSaveAndContinue();

      cy.findByRole('heading', { name: 'Dine opplysninger' }).should('exist');
      cy.clickSaveAndContinue();

      cy.findByRole('heading', { level: 2, name: 'Diverse' }).should('exist');
      cy.findByRole('radiogroup', { name: /Radiopanel 1/ }).within(() => cy.findByLabelText('Radiovalg 1').check());
      cy.clickSaveAndContinue();

      cy.findByRole('heading', { level: 2, name: 'Vedlegg' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/digital-attachment-upload/digital-attachment-upload.spec.ts | Digital submission with attachments uploaded in Fyllut > shows validation errors when files are not uploaded and focuses upload button from error summary
    it('shows validation errors when files are not uploaded', () => {
      cy.findByRole('radiogroup', { name: /Vedlegg 1/ }).within(() => {
        cy.findByRole('radio', { name: TEXTS.statiske.attachment.uploadNow }).check();
      });
      cy.findByRole('radiogroup', { name: /Vedlegg 2/ }).within(() => {
        cy.findByRole('radio', { name: TEXTS.statiske.attachment.uploadNow }).check();
      });
      cy.findByRole('radiogroup', { name: /Annen dokumentasjon/ }).within(() => {
        cy.findByRole('radio', { name: TEXTS.statiske.attachment.uploadNow }).check();
      });
      cy.clickSaveAndContinue();

      const validationErrors = [
        'Du må laste opp fil: Vedlegg 1',
        'Du må laste opp fil: Vedlegg 2',
        'Du må laste opp fil: Annen dokumentasjon',
        'Du må laste opp fil: Vedlegg upload-only',
      ];
      cy.get('[data-cy=error-summary]')
        .should('exist')
        .within(() => {
          cy.findAllByRole('link', { name: /^Du må laste opp fil: .*/ }).should('have.length', validationErrors.length);

          validationErrors.forEach((message) => {
            cy.findByRole('link', { name: message }).should('exist');
          });
        });

      cy.findByRole('link', { name: 'Du må laste opp fil: Vedlegg 1' }).click();
      cy.findAttachment(/Vedlegg 1/).within(() => {
        cy.findByRole('button', { name: TEXTS.statiske.uploadFile.selectFile }).should('have.focus');
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/digital-attachment-upload/digital-attachment-upload.spec.ts | Digital submission with attachments uploaded in Fyllut > renders attachments together with regular components without attachment-panel metadata
    it('renders attachments together with regular components without attachment-panel metadata', () => {
      cy.findByText('Kontroller at vedleggene er riktige før du fortsetter.').should('be.visible');
      cy.findByRole('textbox', { name: /Kommentar til vedlegg/ }).type('Relevant kommentar');
      cy.clickShowAllSteps();
      cy.findByRole('link', { name: 'Oppsummering' }).click();

      // The heading also contains the missing-information icon title while attachments are unanswered.
      cy.findByRole('heading', { level: 3, name: /^Vedlegg/ })
        .closest('[data-cy=form-summary-panel]')
        .within(() => {
          cy.findByText('Kommentar til vedlegg').should('exist');
          cy.findByText('Relevant kommentar').should('exist');
        });
    });

    // Playwright: packages/fyllut/playwright/e2e/digital-attachment-upload/digital-attachment-upload.spec.ts | Digital submission with attachments uploaded in Fyllut > renders the description as formatted text before and after upload
    it('renders the description as formatted text before and after upload', () => {
      const description = 'Har du noen annen dokumentasjon du ønsker å legge ved?';
      cy.findAttachment(/Annen dokumentasjon/).within(() => {
        cy.findByText(description).should('be.visible');
        cy.contains('<p>').should('not.exist');
        cy.findByRole('radio', { name: TEXTS.statiske.attachment.uploadNow }).check();
        cy.findByLabelText(TEXTS.statiske.attachment.attachmentTitle).type('Annet vedlegg 1');
        cy.uploadFile('test.txt');
        cy.findByText(description).should('be.visible');
        cy.contains('<p>').should('not.exist');
      });
    });

    // Playwright: dropped (visual layout geometry check)
    it('keeps the upload read more close to the upload button', () => {
      getUploadOnlyAttachment().within(() => {
        cy.findByRole('button', { name: TEXTS.statiske.uploadFile.selectFile }).then(($button) => {
          cy.findByRole('button', { name: TEXTS.statiske.attachment.sizeAndFormatHeader }).should(($readMore) => {
            const gap = $readMore[0].getBoundingClientRect().top - $button[0].getBoundingClientRect().bottom;
            expect(gap).to.be.within(0, 16);
          });
        });
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/digital-attachment-upload/digital-attachment-upload.spec.ts | Digital submission with attachments uploaded in Fyllut > removes the title when other documentation is no longer uploaded
    it('removes the title when other documentation is no longer uploaded', () => {
      cy.defaultInterceptsMellomlagring();
      cy.findAttachment(/Vedlegg 1/).within(() => {
        cy.findByRole('radio', { name: TEXTS.statiske.attachment.uploadLater }).check();
      });
      cy.findAttachment(/Vedlegg 2/).within(() => {
        cy.findByRole('radio', { name: TEXTS.statiske.attachment.uploadLater }).check();
      });
      getUploadOnlyAttachment().within(() => cy.uploadFile('test.txt'));
      cy.findAttachment(/Annen dokumentasjon/).within(() => {
        cy.findByRole('radio', { name: TEXTS.statiske.attachment.uploadNow }).check();
        cy.findByLabelText(TEXTS.statiske.attachment.attachmentTitle).type('Abandoned title');
        cy.findByLabelText(TEXTS.statiske.attachment.attachmentTitle).clear();
        cy.findByRole('radio', { name: TEXTS.statiske.attachment.nei }).check();
      });
      cy.clickSaveAndContinue();

      cy.wait('@updateMellomlagring').then(({ request }) => {
        const otherAttachments = Object.values(request.body.submission.data)
          .flat()
          .filter((value) => (value as { type?: string } | undefined)?.type === 'other');
        expect(otherAttachments).to.have.length(1);
        expect(otherAttachments[0]).to.include({ value: 'nei' }).and.not.have.property('title');
      });
    });

    describe('uploading files', () => {
      beforeEach(() => {
        cy.findAttachment(/Vedlegg 1/).within(() => {
          cy.findByRole('radio', { name: TEXTS.statiske.attachment.uploadNow }).check();
          cy.uploadFile('small-file.txt');
        });

        cy.findAttachment(/Vedlegg 2/).within(() => {
          cy.findByRole('radio', { name: TEXTS.statiske.attachment.uploadNow }).check();
          cy.uploadFile('another-small-file.txt');
        });
        getUploadOnlyAttachment().within(() => cy.uploadFile('test.txt'));

        cy.findAttachment(/Annen dokumentasjon/).within(() => {
          cy.findByRole('radio', { name: TEXTS.statiske.attachment.uploadNow }).check();
          cy.findByLabelText(TEXTS.statiske.attachment.attachmentTitle).type('Annet vedlegg 1');
          cy.uploadFile('test.txt');
        });
        cy.clickSaveAndContinue();

        cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
      });

      // Playwright: packages/fyllut/playwright/e2e/digital-attachment-upload/digital-attachment-upload.spec.ts | Digital submission with attachments uploaded in Fyllut > uploading files > shows uploaded attachments on summary page
      it('shows uploaded attachments on summary page', () => {
        cy.findByRole('heading', { level: 3, name: 'Vedlegg' })
          .should('exist')
          .closest('[data-cy=form-summary-panel]')
          .within(() => {
            cy.findByText('Vedlegg 1').should('exist');
            cy.findByText('Vedlegg 2').should('exist');
            cy.findByText('Vedlegg upload-only').should('exist');
            cy.findByText('Annet vedlegg 1').should('exist');
          });
      });

      ['upload', 'delete'].forEach((operation) => {
        ['success', 'failure'].forEach((outcome) => {
          // The intercept stays pending while the test edits, navigates and attempts submission.
          // Playwright: packages/fyllut/playwright/e2e/digital-attachment-upload/digital-attachment-upload.spec.ts | Digital submission with attachments uploaded in Fyllut > uploading files > blocks submission during a pending upload and recovers after success (plus failure and pending delete success/failure variants)
          it(
            `blocks submission during a pending ${operation} and recovers after ${outcome}`,
            { defaultCommandTimeout: 30000 },
            () => {
              let submitRequests = 0;
              cy.intercept('POST', '**/api/send-inn/digital-application/*', () => {
                submitRequests += 1;
              });
              let releaseResponse: () => void = () => {
                throw new Error('Attachment request has not been intercepted');
              };
              cy.intercept(
                {
                  method: operation === 'upload' ? 'POST' : 'DELETE',
                  url:
                    operation === 'upload'
                      ? '**/api/send-inn/digital-application/*/attachments/*'
                      : '**/api/send-inn/digital-application/*/attachments/*/*',
                  times: 1,
                },
                (request) =>
                  new Cypress.Promise<void>((resolve) => {
                    releaseResponse = () => {
                      if (outcome === 'failure') {
                        request.reply({ statusCode: 503, body: { errorCode: 'SERVICE_UNAVAILABLE' } });
                      } else if (operation === 'delete') {
                        request.reply({ statusCode: 204 });
                      } else {
                        request.continue();
                      }
                      resolve();
                    };
                  }),
              ).as('pendingAttachment');

              cy.clickPreviousStep();
              cy.contains('[data-cy=attachment-upload]', 'Vedlegg 1').within(() => {
                if (operation === 'upload') {
                  cy.uploadFile('another-small-file.txt');
                } else {
                  cy.findByRole('button', { name: 'Slett filen' }).click();
                }
              });
              cy.findByRole('textbox', { name: /Kommentar til vedlegg/ }).type('Edited while pending');
              cy.clickSaveAndContinue();
              cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
              cy.findByRole('button', { name: TEXTS.grensesnitt.navigation.sendToNav })
                .should('be.enabled')
                .and('have.attr', 'data-variant', 'secondary');
              cy.findByText(TEXTS.statiske.attachment.pendingOperations).should('not.exist');
              cy.findByRole('button', { name: TEXTS.grensesnitt.navigation.sendToNav }).click();
              cy.findByText(TEXTS.statiske.attachment.pendingOperations).should('be.visible');
              cy.then(() => submitRequests).should('eq', 0);
              cy.findByText('Edited while pending').should('exist');

              cy.then(() => releaseResponse());
              cy.wait('@pendingAttachment')
                .its('response.statusCode')
                .should('eq', outcome === 'failure' ? 503 : operation === 'upload' ? 201 : 204);
              cy.findByRole('button', { name: TEXTS.grensesnitt.navigation.sendToNav }).should('be.enabled');
              cy.findByText(TEXTS.statiske.attachment.pendingOperations).should('not.exist');
              if (operation === 'upload') {
                cy.findByRole('button', { name: TEXTS.grensesnitt.navigation.sendToNav }).should(
                  'have.attr',
                  'data-variant',
                  'primary',
                );
              } else {
                cy.findByRole('button', { name: TEXTS.grensesnitt.navigation.sendToNav }).should(
                  'have.attr',
                  'data-variant',
                  'secondary',
                );
                if (outcome === 'failure') {
                  cy.findAllByRole('button', { name: TEXTS.grensesnitt.summaryPage.editAnswers }).first().click();
                  cy.intercept('DELETE', '**/api/send-inn/digital-application/*/attachments/*/*', {
                    statusCode: 204,
                  }).as('retryDelete');
                  cy.contains('[data-cy=attachment-upload]', 'Vedlegg 1').within(() => {
                    cy.findByText('small-file.txt').should('be.visible');
                    cy.findByText(TEXTS.statiske.uploadFile.deleteFileError).should('be.visible');
                    cy.findByRole('button', { name: 'Slett filen' }).click();
                    cy.wait('@retryDelete').its('response.statusCode').should('eq', 204);
                    cy.findByText('small-file.txt').should('not.exist');
                    cy.findByText(TEXTS.statiske.uploadFile.deleteFileError).should('not.exist');
                    cy.uploadFile('small-file.txt', { verifyUpload: true });
                  });
                  cy.clickSaveAndContinue();
                  cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
                  cy.findByRole('button', { name: TEXTS.grensesnitt.navigation.sendToNav }).should(
                    'have.attr',
                    'data-variant',
                    'primary',
                  );
                }
              }
            },
          );
        });
      });

      // Playwright: packages/fyllut/playwright/e2e/digital-attachment-upload/digital-attachment-upload.spec.ts | Digital submission with attachments uploaded in Fyllut > uploading files > submits attachments and grants the user digital access
      it('submits attachments and grants the user digital access', () => {
        cy.mocksUseRouteVariant('post-familie-pdf:success-tc07');
        cy.mocksUseRouteVariant('post-digital-soknad:success-tc07');
        cy.clickSendNav();

        cy.findByRole('heading', { level: 2, name: 'Kvittering' }).should('exist');
        cy.findByText('Vedlegg 1').should('exist');
        cy.findByText('Vedlegg 2').should('exist');
        cy.findByText('Vedlegg upload-only').should('exist');
        cy.findByText('Annet vedlegg 1').should('exist');
      });
    });
  });
});
