/*
 * Tests that the alert component (react) renders correctly
 * Also tests that exisiting alerts in older form definitions renders correctly
 */

import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';

describe('Attachment', () => {
  const attachmentGroupName = /^Ny vedleggskomponent/;

  beforeEach(() => {
    cy.defaultIntercepts();
    cy.visit('/fyllut/attachments/vedlegg?sub=paper');
    cy.defaultWaits();
  });

  const TITLE = {
    attachment: 'Ny vedleggskomponent',
    attachmentWithOneOption: 'Vedlegg med ett valg',
    oldAttachment: 'Gammel radio komponent',
    legacyValuesAttachment: 'Legacy values array',
    textarea: 'Ledetekst tilleggsinformasjon',
  };

  // Playwright: packages/fyllut/playwright/e2e/attachment/attachment.spec.ts | Attachment > Attachment settings and legacy configurations > lists options in predefined order, handles conditional textarea, single option, and legacy values array
  it('lists attachment values in pre-defined order', () => {
    cy.findByRole('radiogroup', { name: attachmentGroupName })
      .should('exist')
      .within(() => {
        cy.get('input').should('have.length', 3);
        cy.get('input').eq(0).should('have.value', 'leggerVedNaa');
        cy.get('input').eq(1).should('have.value', 'ettersender');
        cy.get('input').eq(2).should('have.value', 'nei');
      });
  });

  // Playwright: packages/fyllut/playwright/e2e/attachment/attachment.spec.ts | Attachment > Attachment settings and legacy configurations > lists options in predefined order, handles conditional textarea, single option, and legacy values array
  it('check different attachment settings', () => {
    cy.findByRole('textbox', { name: TITLE.textarea }).should('not.exist');

    cy.findByRole('radiogroup', { name: attachmentGroupName })
      .should('exist')
      .within(() => {
        cy.findByLabelText(TEXTS.statiske.attachment.leggerVedNaa).should('exist').check();
        cy.findByLabelText(TEXTS.statiske.attachment.leggerVedNaa).should('be.checked');
      });

    cy.findByRole('textbox', { name: TITLE.textarea }).should('exist');
    cy.findByRole('textbox', { name: TITLE.textarea }).type('Dette er en test');
    cy.findByRole('textbox', { name: TEXTS.statiske.attachment.attachmentTitle }).type('Dokumentasjon av utgifter');

    cy.findByRole('group', { name: TITLE.attachmentWithOneOption }).within(() => {
      cy.findByLabelText(TEXTS.statiske.attachment.leggerVedNaa).check();
    });

    cy.findByRole('radiogroup', { name: TITLE.oldAttachment })
      .should('exist')
      .within(() => {
        cy.findByLabelText(TEXTS.statiske.attachment.levertTidligere).should('exist').check();
        cy.findByLabelText(TEXTS.statiske.attachment.levertTidligere).should('be.checked');
      });

    cy.findByRole('radiogroup', { name: new RegExp(`^${TITLE.legacyValuesAttachment}`) }).within(() => {
      cy.findByLabelText('Jeg ettersender dokumentasjonen senere').check();
    });

    cy.clickNextStep();

    cy.contains('dt', TITLE.attachment).should('exist');
    cy.contains('dd', 'Dette er en test').should('exist');
    cy.contains('dt', TITLE.attachmentWithOneOption).should('exist');
    cy.contains('dt', TITLE.oldAttachment).should('exist');
    cy.contains('dd', TEXTS.statiske.attachment.levertTidligere).should('exist');
    cy.contains('dt', TITLE.legacyValuesAttachment).should('exist');
    cy.contains('dd', 'Jeg ettersender dokumentasjonen senere').should('exist');

    cy.go('back');
    cy.findByRole('radiogroup', { name: attachmentGroupName }).should('exist');

    cy.findByRole('textbox', { name: TITLE.textarea }).should('exist');

    cy.findByRole('radiogroup', { name: attachmentGroupName }).within(() => {
      cy.findByLabelText(TEXTS.statiske.attachment.ettersender).should('exist').check();
      cy.findByLabelText(TEXTS.statiske.attachment.ettersender).should('be.checked');
    });

    cy.findByRole('textbox', { name: TITLE.textarea }).should('not.exist');

    cy.findByRole('radiogroup', { name: attachmentGroupName }).within(() => {
      cy.findByLabelText(TEXTS.statiske.attachment.nei).should('exist').check();
      cy.findByLabelText(TEXTS.statiske.attachment.nei).should('be.checked');
    });

    cy.findByRole('textbox', { name: TITLE.textarea }).should('not.exist');
    cy.get('.aksel-alert').should('not.exist');
  });

  // Playwright: packages/fyllut/playwright/e2e/attachment/attachment.spec.ts | Attachment > Attachment settings and legacy configurations > focuses required attachment radiogroups from error summary links and clears errors once answered
  it('is focusable', () => {
    cy.clickNextStep();

    cy.get('[data-cy=error-summary]')
      .should('exist')
      .within(() => {
        cy.findByRole('heading', { name: TEXTS.validering.error }).should('have.focus');
        cy.get('li').should('have.length', 3);
        cy.findByRole('link', { name: `Du må fylle ut: ${TITLE.oldAttachment}` })
          .should('exist')
          .click();
      });

    cy.findByRole('radiogroup', { name: TITLE.oldAttachment })
      .should('have.focus')
      .within(() => {
        cy.findByLabelText(TEXTS.statiske.attachment.leggerVedNaa).click();
      });

    cy.get('[data-cy=error-summary]')
      .should('exist')
      .within(() => {
        cy.get('li').should('have.length', 2);
        cy.findByRole('link', { name: `Du må fylle ut: ${TITLE.attachment}` })
          .should('exist')
          .click();
      });

    cy.findByRole('radiogroup', { name: attachmentGroupName })
      .should('have.focus')
      .within(() => {
        cy.findByLabelText(TEXTS.statiske.attachment.leggerVedNaa).click();
      });

    cy.findByRole('group', { name: TITLE.attachmentWithOneOption }).within(() => {
      cy.findByLabelText(TEXTS.statiske.attachment.leggerVedNaa).check();
    });

    cy.findByRole('textbox', { name: TEXTS.statiske.attachment.attachmentTitle }).type('Dokumentasjon av utgifter');
    cy.get('[data-cy=error-summary]').should('not.exist');
    cy.clickNextStep();

    cy.findByRole('heading', { name: 'Oppsummering' }).shouldBeVisible();
  });

  // Playwright: packages/fyllut/playwright/e2e/attachment/attachment.spec.ts | Attachment > Attachment settings and legacy configurations > validates single-option attachment after being checked and unchecked
  it('validates attachment with one option after being checked and unchecked', () => {
    cy.findByRole('radiogroup', { name: attachmentGroupName }).within(() => {
      cy.findByLabelText(TEXTS.statiske.attachment.ettersender).check();
    });

    cy.findByRole('radiogroup', { name: TITLE.oldAttachment }).within(() => {
      cy.findByLabelText(TEXTS.statiske.attachment.levertTidligere).check();
    });

    cy.clickNextStep();

    cy.get('[data-cy=error-summary]')
      .should('exist')
      .within(() => {
        cy.findByRole('heading', { name: TEXTS.validering.error }).should('have.focus');
        cy.get('li').should('have.length', 1);
        cy.findByRole('link', { name: `Du må fylle ut: ${TITLE.attachmentWithOneOption}` }).should('exist');
      });

    cy.findByRole('group', { name: TITLE.attachmentWithOneOption }).within(() => {
      cy.findByLabelText(TEXTS.statiske.attachment.leggerVedNaa).check();
      cy.findByLabelText(TEXTS.statiske.attachment.leggerVedNaa).uncheck();
    });

    cy.get('[data-cy=error-summary]').should('not.exist');

    cy.clickNextStep();

    cy.get('[data-cy=error-summary]')
      .should('exist')
      .within(() => {
        cy.findByRole('heading', { name: TEXTS.validering.error }).should('have.focus');
        cy.get('li').should('have.length', 1);
        cy.findByRole('link', { name: `Du må fylle ut: ${TITLE.attachmentWithOneOption}` }).should('exist');
      });
  });
});
