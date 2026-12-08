import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';

const ACTIVITIES_LABEL = TEXTS.statiske.activities.label;
const ACTIVITIES_LABEL_EN = 'What activity are you applying for support for?';
const DEFAULT_ACTIVITY = TEXTS.statiske.activities.defaultActivity;
const ACTIVITY_TEXT = 'Arbeidstrening: 01. desember 2023 - 06. april 2024';

describe('Activities', () => {
  before(() => {
    cy.configMocksServer();
  });

  beforeEach(() => {
    cy.mocksRestoreRouteVariants();
    cy.defaultInterceptsMellomlagring();
    cy.defaultInterceptsExternal();
    cy.defaultIntercepts();
  });

  describe('Display', () => {
    beforeEach(() => {
      cy.visit('/fyllut/activities/visning?sub=digital');
      cy.defaultWaits();
      cy.wait('@getActivities');
    });

    // Playwright: packages/fyllut/playwright/e2e/activities/activities.spec.ts | Activities > Display and translation > allows selecting a fetched or default activity and renders descriptions
    it('should allow selecting an activity', () => {
      cy.findByRole('radiogroup', { name: ACTIVITIES_LABEL }).within(() => {
        cy.findByRole('radio', { name: ACTIVITY_TEXT }).check();
        cy.findByRole('radio', { name: ACTIVITY_TEXT }).should('be.checked');
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/activities/activities.spec.ts | Activities > Display and translation > allows selecting a fetched or default activity and renders descriptions
    it('should allow selecting the default activity', () => {
      cy.findByRole('radiogroup', { name: ACTIVITIES_LABEL }).within(() => {
        cy.findByRole('radio', { name: DEFAULT_ACTIVITY }).check();
        cy.findByRole('radio', { name: DEFAULT_ACTIVITY }).should('be.checked');
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/activities/activities.spec.ts | Activities > Display and translation > allows selecting a fetched or default activity and renders descriptions
    it('should render description', () => {
      cy.withinComponent('Aktivitet med beskrivelse', () => {
        cy.contains('Dette er en beskrivelse').should('be.visible');
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/activities/activities.spec.ts | Activities > Display and translation > allows selecting a fetched or default activity and renders descriptions
    it('should render additionalDescription', () => {
      cy.withinComponent('Aktivitet med beskrivelse', () => {
        cy.findByRole('button', { name: 'mer' }).should('exist');
        cy.contains('Dette er utvidet beskrivelse').should('not.be.visible');
        cy.findByRole('button', { name: 'mer' }).click();
        cy.contains('Dette er utvidet beskrivelse').should('be.visible');
      });
    });
  });

  describe('Translation', () => {
    beforeEach(() => {
      const draftId = '00000000-0000-4000-8000-000000000001';
      cy.intercept('GET', `/fyllut/api/send-inn/soknad/${draftId}`, {
        statusCode: 200,
        body: {
          innsendingsId: draftId,
          endretDato: '2026-08-27T10:00:00Z',
          skalSlettesDato: '2026-09-24',
          hoveddokumentVariant: {
            document: {
              language: 'en',
              data: { data: {} },
            },
          },
        },
      });
      cy.visit(`/fyllut/activities/visning?sub=digital&lang=en&innsendingsId=${draftId}`);
      cy.defaultWaits();
      cy.wait('@getActivities');
    });

    // Playwright: packages/fyllut/playwright/e2e/activities/activities.spec.ts | Activities > Display and translation > translates label and description to English
    it('should translate label', () => {
      cy.findByRole('radiogroup', { name: ACTIVITIES_LABEL_EN }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/activities/activities.spec.ts | Activities > Display and translation > translates label and description to English
    it('should translate description', () => {
      cy.withinComponent(`Aktivitet med beskrivelse (en)`, () => {
        cy.contains('Dette er en beskrivelse (en)').should('be.visible');
      });
    });
  });
});
