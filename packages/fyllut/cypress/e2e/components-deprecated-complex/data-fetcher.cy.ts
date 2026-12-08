import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';
import { expect } from 'chai';

describe('Data fetcher', () => {
  const LABEL_AKTIVITETSVELGER = 'Aktivitetsvelger';
  const startFromIntroPage = () => {
    cy.clickIntroPageConfirmation();
    cy.clickStart();
  };

  before(() => {
    cy.configMocksServer();
    cy.defaultIntercepts();
  });

  after(() => {
    cy.mocksRestoreRouteVariants();
  });

  describe('Rendering', () => {
    describe('dataFetcher outside container', () => {
      // Playwright: packages/fyllut/playwright/e2e/data-fetcher/data-fetcher.spec.ts | DataFetcher > Rendering outside container > renders fetched activities when data exists
      it('should render component when data exists', () => {
        cy.mocksUseRouteVariant('get-register-data-activities:success');
        cy.visit('/fyllut/datafetchertest/arbeidsrettetaktivitet?sub=digital');
        cy.findByRole('group', { name: LABEL_AKTIVITETSVELGER })
          .should('exist')
          .within(() => {
            cy.findAllByRole('checkbox').should('have.length', 3);
          });
      });

      // Playwright: packages/fyllut/playwright/e2e/data-fetcher/data-fetcher.spec.ts | DataFetcher > Rendering outside container > shows a message instead of the activity picker and skips required validation when data is empty
      it('should not render component when data is empty', () => {
        cy.mocksUseRouteVariant('get-register-data-activities:success-empty');
        cy.visit('/fyllut/datafetchertest/arbeidsrettetaktivitet?sub=digital');
        cy.findByRole('group', { name: LABEL_AKTIVITETSVELGER }).should('not.exist');
        cy.get('.aksel-alert--warning').contains('Ingen aktiviteter ble hentet');
      });

      // Playwright: packages/fyllut/playwright/e2e/data-fetcher/data-fetcher.spec.ts | DataFetcher > Rendering outside container > shows an error instead of the activity picker and skips required validation when fetch fails
      it('should not render component when backend fails', () => {
        cy.mocksUseRouteVariant('get-register-data-activities:error');
        cy.visit('/fyllut/datafetchertest/arbeidsrettetaktivitet?sub=digital');
        cy.findByRole('group', { name: LABEL_AKTIVITETSVELGER }).should('not.exist');
        cy.get('.aksel-alert--error').contains('Kall for å hente aktiviteter feilet');
      });
    });

    describe('dataFetcher inside container', () => {
      // Playwright: packages/fyllut/playwright/e2e/data-fetcher/data-fetcher.spec.ts | DataFetcher > Summary page and PDF > shows selected activity in summary and allows editing selected activities
      it('should render component when data exists', () => {
        cy.mocksUseRouteVariant('get-register-data-activities:success');
        cy.visit('/fyllut/datafetchercontainer/aktivitetsoversikt?sub=digital');
        cy.get('.aksel-alert--info').contains('Aktiviteter er hentet');
        cy.findByRole('group', { name: LABEL_AKTIVITETSVELGER })
          .should('exist')
          .within(() => {
            cy.findAllByRole('checkbox').should('have.length', 3);
          });
      });

      // Playwright: packages/fyllut/playwright/e2e/data-fetcher/data-fetcher.spec.ts | DataFetcher > Rendering inside container > hides component and keeps success alert when data is empty
      it('should not render component when data is empty', () => {
        cy.mocksUseRouteVariant('get-register-data-activities:success-empty');
        cy.visit('/fyllut/datafetchercontainer/aktivitetsoversikt?sub=digital');
        cy.get('.aksel-alert--info').contains('Aktiviteter er hentet');
        cy.findByRole('group', { name: LABEL_AKTIVITETSVELGER }).should('not.exist');
      });

      // Playwright: packages/fyllut/playwright/e2e/data-fetcher/data-fetcher.spec.ts | DataFetcher > Rendering inside container > hides component and shows error alert when backend fails
      it('should not render component when backend fails', () => {
        cy.mocksUseRouteVariant('get-register-data-activities:error');
        cy.visit('/fyllut/datafetchercontainer/aktivitetsoversikt?sub=digital');
        cy.get('.aksel-alert--error').contains('Kall for å hente aktiviteter feilet');
        cy.findByRole('group', { name: LABEL_AKTIVITETSVELGER }).should('not.exist');
      });
    });
  });

  describe('Annet option', () => {
    describe('When API returns list containing data', () => {
      beforeEach(() => {
        cy.mocksUseRouteVariant('get-register-data-activities:success');
        cy.visit('/fyllut/datafetcherannettest/arbeidsrettetaktivitet?sub=digital');
      });

      // Playwright: packages/fyllut/playwright/e2e/data-fetcher/data-fetcher.spec.ts | DataFetcher > Annet option > renders Annet option when data exists and evaluates selected OTHER conditional
      it('renders annet option when showOther is checked', () => {
        cy.findByRole('group', { name: LABEL_AKTIVITETSVELGER })
          .should('exist')
          .within(() => {
            cy.findAllByRole('checkbox').should('have.length', 4);
            cy.findByRole('checkbox', { name: 'Annet' }).should('exist');
          });
      });

      // Playwright: packages/fyllut/playwright/e2e/data-fetcher/data-fetcher.spec.ts | DataFetcher > Annet option > renders Annet option when data exists and evaluates selected OTHER conditional
      it('selects annet option on click', () => {
        cy.get('.aksel-alert--warning').should('not.exist');
        cy.findByRole('checkbox', { name: 'Annet' }).should('exist').check();
        cy.get('.aksel-alert--warning').contains('Du har valgt annen aktivitet');
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/data-fetcher/data-fetcher.spec.ts | DataFetcher > Annet option > does not render Annet option when API returns empty list
    it('should not render annet option when showOther is checked and API returns empty list', () => {
      cy.mocksUseRouteVariant('get-register-data-activities:success-empty');
      cy.visit('/fyllut/datafetcherannettest/arbeidsrettetaktivitet?sub=digital');
      cy.findByRole('group', { name: LABEL_AKTIVITETSVELGER }).should('not.exist');
      cy.get('.aksel-alert--warning').contains('Ingen aktiviteter ble hentet');
    });
  });

  describe('Validation errors', () => {
    beforeEach(() => {
      cy.mocksRestoreRouteVariants();
    });

    // Playwright: packages/fyllut/playwright/e2e/data-fetcher/data-fetcher.spec.ts | DataFetcher > Validation > displays validation error, focuses group from error link, and clears error after checking
    it('should display validation error', () => {
      cy.visit('/fyllut/datafetchertest/arbeidsrettetaktivitet?sub=digital');
      cy.clickSaveAndContinue();

      cy.get('[data-cy=error-summary]')
        .should('exist')
        .within(() => {
          cy.findByRole('link', { name: 'Du må fylle ut: Aktivitetsvelger' }).should('exist').click();
        });

      cy.findByRole('group', { name: LABEL_AKTIVITETSVELGER })
        .should('exist')
        .should('have.focus')
        .within(() => {
          cy.findByRole('checkbox', { name: 'Aktivitet 1' }).should('exist').check();
        });
      cy.get('[data-cy=error-summary]').should('not.exist');
      cy.clickSaveAndContinue();
      cy.findByRole('heading', { name: 'Vedlegg' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/data-fetcher/data-fetcher.spec.ts | DataFetcher > Rendering outside container > shows a message instead of the activity picker and skips required validation when data is empty
    it('should not display validation error when data is empty', () => {
      cy.mocksUseRouteVariant('get-register-data-activities:success-empty');
      cy.visit('/fyllut/datafetchertest/arbeidsrettetaktivitet?sub=digital');
      cy.clickSaveAndContinue();
      cy.findByRole('link', { name: `Du må fylle ut: Aktivitetsvelger` }).should('not.exist');
      cy.findByRole('heading', { name: 'Vedlegg' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/data-fetcher/data-fetcher.spec.ts | DataFetcher > Rendering outside container > shows an error instead of the activity picker and skips required validation when fetch fails
    it('should disregard required validation when fetch fails', () => {
      cy.mocksUseRouteVariant('get-register-data-activities:error');

      cy.visit('/fyllut/datafetchertest/arbeidsrettetaktivitet?sub=digital');
      cy.contains('Kall for å hente aktiviteter feilet').should('exist');

      cy.clickSaveAndContinue();
      cy.findByRole('link', { name: `Du må fylle ut: Aktivitetsvelger` }).should('not.exist');
      cy.findByRole('heading', { name: 'Vedlegg' }).should('exist');
    });
  });

  describe('Conditionals', () => {
    beforeEach(() => {
      cy.mocksRestoreRouteVariants();
      cy.defaultIntercepts();
      cy.visit('/fyllut/datafetchertest/arbeidsrettetaktivitet?sub=digital');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/data-fetcher/data-fetcher.spec.ts | DataFetcher > Conditionals and paper mode > shows conditional alert referring to checked activity type
    it('should show component with conditional referring to checked item', () => {
      cy.get('.aksel-alert--info').should('not.exist');
      cy.findByRole('group', { name: LABEL_AKTIVITETSVELGER })
        .should('exist')
        .within(() => {
          cy.findByRole('checkbox', { name: 'Aktivitet 3' }).should('exist').check();
        });
      cy.get('.aksel-alert--info').contains('Du har valgt aktivitet med type TILTAK');
    });
  });

  describe('Paper submission', () => {
    beforeEach(() => {
      cy.intercept('GET', '/fyllut/api/register-data/*').as('registerData');
      cy.mocksRestoreRouteVariants();
      cy.defaultIntercepts();
      cy.visit('/fyllut/datafetchertest/arbeidsrettetaktivitet?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/data-fetcher/data-fetcher.spec.ts | DataFetcher > Conditionals and paper mode > hides component without fetching data, skips validation, and evaluates fetchDisabled in paper mode
    it('should hide component and not fetch data', () => {
      cy.get('.aksel-alert--warning').contains('Ingen aktiviteter ble hentet');
      cy.findByRole('group', { name: LABEL_AKTIVITETSVELGER }).should('not.exist');
      cy.findByRole('group', { name: LABEL_AKTIVITETSVELGER }).should('not.exist');
      cy.get('@registerData.all').should('have.length', 0);
    });

    // Playwright: packages/fyllut/playwright/e2e/data-fetcher/data-fetcher.spec.ts | DataFetcher > Conditionals and paper mode > hides component without fetching data, skips validation, and evaluates fetchDisabled in paper mode
    it('should not validate component', () => {
      cy.clickNextStep();
      cy.get('[data-cy=error-summary]').should('not.exist');
      cy.findByRole('heading', { name: 'Vedlegg' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/data-fetcher/data-fetcher.spec.ts | DataFetcher > Conditionals and paper mode > hides component without fetching data, skips validation, and evaluates fetchDisabled in paper mode
    it('should show component which is conditionally shown when fetch is disabled', () => {
      cy.clickNextStep();
      cy.get('[data-cy=error-summary]').should('not.exist');

      cy.findByRole('heading', { name: 'Vedlegg' }).should('exist');
      cy.findByLabelText('Faktura fra SFO')
        .should('exist')
        .within(() => {
          cy.findByRole('radio', { name: TEXTS.statiske.attachment.leggerVedNaa }).should('exist').check();
        });
      cy.findByLabelText('Annen dokumentasjon')
        .should('exist')
        .within(() => {
          cy.findByRole('radio', { name: TEXTS.statiske.attachment.nei }).should('exist').check();
        });

      cy.clickNextStep();
      cy.findByRole('heading', { name: 'Oppsummering' }).should('exist');
    });
  });

  describe('Summary page', () => {
    describe('When API returns list containing data', () => {
      beforeEach(() => {
        cy.defaultInterceptsExternal();
        cy.visit('/fyllut/datafetchercontainer/aktivitetsoversikt?sub=digital');
        cy.wait('@getPrefillData');
        cy.findByRole('group', { name: LABEL_AKTIVITETSVELGER })
          .should('exist')
          .within(() => {
            cy.findByRole('checkbox', { name: 'Aktivitet 1' }).should('exist').check();
          });
        cy.clickSaveAndContinue();
        cy.clickShowAllSteps();
        cy.findByRole('link', { name: 'Oppsummering' }).click();
        cy.findByRole('heading', { name: 'Oppsummering' }).should('exist');
      });

      // Playwright: packages/fyllut/playwright/e2e/data-fetcher/data-fetcher.spec.ts | DataFetcher > Summary page and PDF > shows selected activity in summary and allows editing selected activities
      it('shows selected activity label', () => {
        cy.findByRole('heading', { name: 'Velg aktivitet' })
          .should('exist')
          .parent()
          .parent()
          .within(() => {
            cy.findAllByRole('listitem').should('have.length', 1).first().should('contain.text', 'Aktivitet 1');
          });
      });

      // Playwright: packages/fyllut/playwright/e2e/data-fetcher/data-fetcher.spec.ts | DataFetcher > Summary page and PDF > shows selected activity in summary and allows editing selected activities
      it('allows user to edit selected activities', () => {
        cy.clickEditAnswer('Velg aktivitet');
        cy.findByRole('group', { name: LABEL_AKTIVITETSVELGER })
          .should('exist')
          .within(() => {
            cy.findByRole('checkbox', { name: 'Aktivitet 1' }).should('be.checked');
            cy.findByRole('checkbox', { name: 'Aktivitet 2' }).should('not.be.checked');
            cy.findByRole('checkbox', { name: 'Aktivitet 3' }).should('not.be.checked').check();
          });
        cy.clickSaveAndContinue();
        cy.findByRole('link', { name: 'Oppsummering' }).click();
        cy.findByRole('heading', { name: 'Oppsummering' }).should('exist');

        cy.findByRole('heading', { name: 'Velg aktivitet' })
          .should('exist')
          .parent()
          .parent()
          .within(() => {
            cy.findAllByRole('listitem')
              .should('have.length', 2)
              .each((item, index) => {
                expect(item.text()).to.equal(index === 0 ? 'Aktivitet 1' : 'Aktivitet 3');
              });
          });
      });

      // Playwright: packages/fyllut/playwright/e2e/data-fetcher/data-fetcher.spec.ts | DataFetcher > Summary page and PDF > includes aktivitetsvelger in pdfFormData on submit
      it('includes aktivitetsvelger in pdfFormData on submit', () => {
        cy.mocksUseRouteVariant('post-familie-pdf:success-tc20');
        cy.intercept('PUT', '/fyllut/api/send-inn/utfyltsoknad').as('submitMellomlagring');
        cy.findByRole('link', { name: 'Vedlegg' }).click();
        cy.findByRole('heading', { name: 'Vedlegg' }).should('exist');
        cy.findByLabelText('Annen dokumentasjon')
          .should('exist')
          .within(() => {
            cy.findByRole('radio', { name: TEXTS.statiske.attachment.nei }).should('exist').check();
          });

        cy.clickSaveAndContinue();
        cy.findByRole('heading', { name: 'Oppsummering' }).should('exist');
        cy.submitApplication();
        cy.clickSendNav();
        cy.wait('@submitApplication');
      });
    });
  });

  describe('Attachments with conditional using dataFetcher util', () => {
    // Playwright: packages/fyllut/playwright/e2e/data-fetcher/data-fetcher.spec.ts | DataFetcher > Attachments with conditional using dataFetcher util > includes conditional attachment when matching activity type is selected
    // fails
    it('should be included', () => {
      cy.mocksUseRouteVariant('get-register-data-activities:success-two-activities');

      cy.submitApplication((req) => {
        const { submission } = req.body;
        expect(submission.data.hvorMangeAktiviteterErAktuelle).to.eq(2);
        expect(submission.data.uttalelseFraLege.type).to.eq('default');
        expect(submission.data.annenDokumentasjon).to.have.length(1);
      });

      cy.visit('/fyllut/datafetchercheckcondition?sub=digital');
      startFromIntroPage();

      cy.clickShowAllSteps();
      cy.findByRole('link', { name: 'Diverse data' }).should('exist').click();
      cy.findByRole('textbox', { name: 'Startdato (dd.mm.åååå)' }).type('31.12.2000');
      cy.findByRole('group', { name: /Aktivitetsvelger.*/ })
        .should('exist')
        .within(() => {
          cy.findAllByRole('checkbox').should('have.length', 2);
          cy.findByRole('checkbox', { name: /Helse.*/ })
            .should('exist')
            .check();
        });
      cy.clickSaveAndContinue();

      cy.findByRole('textbox', { name: 'Hvor mange aktiviteter er aktuelle?' }).should('exist').type('2');
      cy.clickSaveAndContinue();

      cy.findByRole('heading', { name: 'Vedlegg' }).should('exist');
      cy.findByLabelText(/Uttalelse fra lege/)
        .should('exist')
        .within(() => {
          cy.findByRole('radio', { name: TEXTS.statiske.attachment.levertTidligere }).should('exist').check();
        });
      cy.findByLabelText('Annen dokumentasjon')
        .should('exist')
        .within(() => {
          cy.findByRole('radio', { name: TEXTS.statiske.attachment.nei }).should('exist').check();
        });
      cy.clickSaveAndContinue();

      cy.findByRole('heading', { name: 'Oppsummering' }).should('exist');
      cy.clickSendNav();
      cy.wait('@submitApplication');
    });

    // Playwright: packages/fyllut/playwright/e2e/data-fetcher/data-fetcher.spec.ts | DataFetcher > Attachments with conditional using dataFetcher util > excludes conditional attachment when non-matching activity type is selected
    it('should not be included', () => {
      cy.mocksUseRouteVariant('get-register-data-activities:success-two-activities');

      cy.submitApplication((req) => {
        const { submission } = req.body;
        expect(submission.data.hvorMangeAktiviteterErAktuelle).to.eq(2);
        expect(submission.data.uttalelseFraLege).to.be.undefined;
        expect(submission.data.annenDokumentasjon).to.have.length(1);
      });

      cy.visit('/fyllut/datafetchercheckcondition?sub=digital');
      startFromIntroPage();

      cy.clickShowAllSteps();
      cy.findByRole('link', { name: 'Diverse data' }).should('exist').click();
      cy.findByRole('textbox', { name: 'Startdato (dd.mm.åååå)' }).type('31.12.2000');
      cy.findByRole('group', { name: /Aktivitetsvelger.*/ })
        .should('exist')
        .within(() => {
          cy.findAllByRole('checkbox').should('have.length', 2);
          cy.findByRole('checkbox', { name: /Utdanning.*/ })
            .should('exist')
            .check();
        });
      cy.clickSaveAndContinue();

      cy.findByRole('textbox', { name: 'Hvor mange aktiviteter er aktuelle?' }).should('exist').type('2');
      cy.clickSaveAndContinue();

      cy.findByRole('heading', { name: 'Vedlegg' }).should('exist');
      cy.findByLabelText('Annen dokumentasjon')
        .should('exist')
        .within(() => {
          cy.findByRole('radio', { name: TEXTS.statiske.attachment.nei }).should('exist').check();
        });
      cy.clickSaveAndContinue();

      cy.findByRole('heading', { name: 'Oppsummering' }).should('exist');
      cy.clickSendNav();
      cy.wait('@submitApplication');
    });
  });
});
