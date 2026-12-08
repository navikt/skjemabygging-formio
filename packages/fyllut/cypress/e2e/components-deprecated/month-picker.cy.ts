/*
 * Tests that the month picker component (react) renders and functions correctly
 */

import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';
import { expect } from 'chai';

const today = new Date('2024-08-01');

describe('Month picker', () => {
  before(() => {
    cy.configMocksServer();
  });

  after(() => {
    cy.mocksRestoreRouteVariants();
  });

  describe('Paper', () => {
    beforeEach(() => {
      // Overwrite native global definition of current date
      cy.clock(today, ['Date']);
      cy.defaultIntercepts();
      cy.visit('/fyllut/monthpickertest/veiledning?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/month-picker/month-picker.spec.ts | MonthPicker > Form > submits formatted Norwegian month names through summary and PDF download
    it('should select month and show it in summary', () => {
      cy.findByRole('textbox', { name: 'Required monthPicker' }).should('exist');
      cy.findByRole('textbox', { name: 'Required monthPicker' }).type('01.2022');

      cy.clickNextStep();

      cy.findByRole('radio', { name: 'Jeg legger det ved dette skjemaet' }).check();
      cy.findByRole('textbox', { name: TEXTS.statiske.attachment.attachmentTitle }).type('Dokumentasjon av utgifter');

      cy.clickNextStep();

      // Summary
      cy.findByRole('heading', { level: 2, name: 'Oppsummering' }).should('exist');
      cy.get('dl')
        .eq(0)
        .within(() => {
          cy.get('dt').eq(0).should('contain.text', 'Required monthPicker');
          cy.get('dd').eq(0).should('contain.text', 'Januar 2022');
        });
    });

    // Playwright: packages/fyllut/playwright/e2e/month-picker/month-picker.spec.ts | MonthPicker > Validation > validates required month and moves focus from the error link
    it('should show error for required month picker', () => {
      cy.clickNextStep();

      // Error summary
      cy.get('[data-cy=error-summary]')
        .should('exist')
        .within(() => {
          cy.findByRole('link', { name: 'Du må fylle ut: Required monthPicker' }).should('exist');
        });

      // Component error
      cy.findAllByText('Du må fylle ut: Required monthPicker').should('have.length', 2);
    });

    // Playwright: packages/fyllut/playwright/e2e/month-picker/month-picker.spec.ts | MonthPicker > Validation > validates input format, exact min/max year, and relative earliest/latest year
    it('should show error for exact min/max dates', () => {
      cy.findByRole('textbox', { name: 'Required monthPicker' }).should('exist');
      cy.findByRole('textbox', { name: 'Required monthPicker' }).type('01.2022');

      // Min
      cy.findByRole('textbox', { name: 'Min/max monthPicker (valgfritt)' }).should('exist');
      cy.findByRole('textbox', { name: 'Min/max monthPicker (valgfritt)' }).type('01.2019');
      cy.clickNextStep();
      cy.findAllByText('Min/max monthPicker kan ikke være før 2020').should('have.length', 2);

      // Max
      cy.findByRole('textbox', { name: 'Min/max monthPicker (valgfritt)' }).clear();
      cy.findByRole('textbox', { name: 'Min/max monthPicker (valgfritt)' }).type('01.2028');
      cy.clickNextStep();
      cy.findAllByText('Min/max monthPicker kan ikke være senere enn 2024').should('have.length', 2);
    });

    // Playwright: packages/fyllut/playwright/e2e/month-picker/month-picker.spec.ts | MonthPicker > Validation > validates input format, exact min/max year, and relative earliest/latest year
    it('should show error for relative min/max dates', () => {
      cy.findByRole('textbox', { name: 'Required monthPicker' }).should('exist');
      cy.findByRole('textbox', { name: 'Required monthPicker' }).type('01.2022');

      // Min
      cy.findByRole('textbox', { name: 'Relative monthPicker (valgfritt)' }).should('exist');
      cy.findByRole('textbox', { name: 'Relative monthPicker (valgfritt)' }).type('01.2015');
      cy.clickNextStep();
      cy.findAllByText('Relative monthPicker kan ikke være før 2019').should('have.length', 2);

      // Max
      cy.findByRole('textbox', { name: 'Relative monthPicker (valgfritt)' }).clear();
      cy.findByRole('textbox', { name: 'Relative monthPicker (valgfritt)' }).type('01.2028');
      cy.clickNextStep();
      cy.findAllByText('Relative monthPicker kan ikke være senere enn 2027').should('have.length', 2);
    });

    // Playwright: packages/fyllut/playwright/e2e/month-picker/month-picker.spec.ts | MonthPicker > Validation > validates required month and moves focus from the error link
    it('has focus after clicking validation message link', () => {
      cy.clickNextStep();

      cy.findAllByText('Du må fylle ut: Required monthPicker').should('have.length', 2);
      cy.get('[data-cy=error-summary]')
        .should('exist')
        .within(() => {
          cy.findByRole('link', { name: 'Du må fylle ut: Required monthPicker' }).should('exist').click();
        });

      cy.findByRole('textbox', { name: 'Required monthPicker' }).should('have.focus');
      cy.findByRole('textbox', { name: 'Required monthPicker' }).type('02.2024');
      cy.clickNextStep();

      cy.findByRole('heading', { name: 'Vedlegg' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/month-picker/month-picker.spec.ts | MonthPicker > Calendar dialog and digital drafts > opens the month picker dialog with a year select on the allowed range
    it('lets you pick year from a select, if the monthpicker has an allowed range', () => {
      cy.findByRole('textbox', { name: 'Relative monthPicker (with today as base) (valgfritt)' })
        .parent()
        .within(() => cy.findByRole('button', { name: 'Åpne månedsvelger' }).click());
      cy.findByRole('combobox', { name: 'År' }).shouldBeVisible();
      cy.findByRole('combobox', { name: 'År' }).should('have.value', '2024');
    });

    // Playwright: packages/fyllut/playwright/e2e/month-picker/month-picker.spec.ts | MonthPicker > Calendar dialog and digital drafts > opens the month picker dialog with a year select on the allowed range
    it('opens dialog on a year inside the allowed range', () => {
      cy.findByRole('textbox', { name: 'MonthPicker with range in the past (valgfritt)' })
        .parent()
        .within(() => cy.findByRole('button', { name: 'Åpne månedsvelger' }).click());
      cy.findByRole('combobox', { name: 'År' }).should('have.value', '2003');
    });
  });

  describe('Digital', () => {
    beforeEach(() => {
      // Overwrite native global definition of current date
      cy.clock(today, ['Date']);
      cy.defaultIntercepts();
      cy.defaultInterceptsMellomlagring();
    });

    afterEach(() => {
      // make sure that we go back to localhost:3001 after each test to avoid cross origin issues in beforeEach
      cy.visit('/fyllut');
    });

    // Playwright: packages/fyllut/playwright/e2e/month-picker/month-picker.spec.ts | MonthPicker > Calendar dialog and digital drafts > saves YYYY-MM submission values in digital mode and hydrates saved drafts including invalid strings
    it('should have correct submission values', () => {
      cy.visit('/fyllut/monthpickertest/veiledning?sub=digital');
      cy.defaultWaits();
      cy.wait('@createMellomlagring');

      // Check for length to ensure all month pickers are rendered, before interacting with them.
      cy.findAllByRole('textbox').should('have.length', 5);

      cy.findByRole('textbox', { name: 'Required monthPicker' }).should('exist');
      cy.findByRole('textbox', { name: 'Required monthPicker' }).type('01.2022');
      cy.findByRole('textbox', { name: 'Required monthPicker' }).should('have.value', 'januar 2022');

      cy.findByRole('textbox', { name: 'Relative monthPicker (valgfritt)' }).should('exist');
      cy.findByRole('textbox', { name: 'Relative monthPicker (valgfritt)' }).type('01.2020');
      cy.findByRole('textbox', { name: 'Relative monthPicker (valgfritt)' }).should('have.value', 'januar 2020');
      cy.updateMellomlagring((req) => {
        const {
          submission: { data },
        } = req.body;

        expect(data.requiredMonthPicker).to.equal('2022-01');
        expect(data.relativeMonthPicker).to.equal('2020-01');
      });

      cy.clickSaveAndContinue();
      cy.wait('@updateMellomlagring');
    });

    // Playwright: packages/fyllut/playwright/e2e/month-picker/month-picker.spec.ts | MonthPicker > Calendar dialog and digital drafts > saves YYYY-MM submission values in digital mode and hydrates saved drafts including invalid strings
    it('should load mellomlagring', () => {
      cy.mocksUseRouteVariant('get-soknad:success-month-picker');
      cy.visit('/fyllut/monthpickertest/veiledning?sub=digital&innsendingsId=62a75280-2a85-4e56-9de2-84faa63a2193');
      cy.defaultWaits();
      cy.wait('@getMellomlagring');

      cy.findByRole('textbox', { name: 'Required monthPicker' }).should('exist');
      cy.findByRole('textbox', { name: 'Required monthPicker' }).should('have.value', 'februar 2022');

      cy.findByRole('textbox', { name: 'Min/max monthPicker (valgfritt)' }).should('exist');
      cy.findByRole('textbox', { name: 'Min/max monthPicker (valgfritt)' }).should('have.value', 'not-a-date');

      cy.findByRole('textbox', { name: 'Relative monthPicker (valgfritt)' }).should('exist');
      cy.findByRole('textbox', { name: 'Relative monthPicker (valgfritt)' }).should('have.value', 'januar 2022');
    });
  });
});
