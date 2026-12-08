import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';

describe('Attachment', () => {
  const LABEL = 'Vedlegg';
  const LABEL_WITH_DESCRIPTION = 'Vedlegg med beskrivelse';
  const LABEL_OTHER = 'Annen dokumentasjon';
  const LABEL_REQUIRED = 'Vedlegg påkrevd';
  const LABEL_NOT_REQUIRED = 'Vedlegg ikke påkrevd';

  const VISNING_URL = '/fyllut/attachment/visning';
  const ANNET_URL = '/fyllut/attachment/annet';
  const VALIDERING_URL = '/fyllut/attachment/validering';
  const UPLOAD_ONLY_URL = '/fyllut/attachmentuploadonly/visning';
  const UPLOAD_ONLY_NOLOGIN_URL = '/fyllut/attachmentuploadonly/visning?sub=digitalnologin';
  const getUploadOnlyAttachment = () => cy.contains('[data-cy=attachment-upload]', 'Vedlegg upload-only');
  const getUploadOnlyOtherAttachment = () =>
    cy.contains('[data-cy=attachment-upload]', 'Annen dokumentasjon upload-only');

  const navigateToAttachmentsForDigitalNoLogin = () => {
    cy.url().then((url) => {
      if (url.includes('/legitimasjon')) {
        cy.findByRole('heading', { name: 'Legitimasjon' }).should('exist');
        cy.findByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' }).within(() =>
          cy.findByLabelText('Norsk pass').check(),
        );
        cy.intercept('POST', '/fyllut/api/send-inn/nologin-application/attachments/personal-id').as('uploadIdFile');
        cy.uploadFile('id-billy-bruker.jpg');
        cy.wait('@uploadIdFile').its('response.statusCode').should('eq', 201);
        cy.findByRole('button', { name: 'Slett filen' }).should('be.visible');
        cy.clickNextStep();
        cy.url().should('not.include', '/legitimasjon');
      }
    });
    cy.clickShowAllSteps();
    cy.findByRole('link', { name: 'Vedlegg' }).click();
    cy.findByRole('heading', { name: 'Vedlegg' }).should('exist');
  };

  beforeEach(() => {
    cy.defaultIntercepts();
  });

  describe('Display', () => {
    beforeEach(() => {
      cy.visit(`${VISNING_URL}?sub=paper`);
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/attachment/attachment.spec.ts | Attachment > Display > renders enabled default options, allows selection, and shows descriptions
    it('renders enabled options for default type', () => {
      cy.findByRole('radiogroup', { name: LABEL }).within(() => {
        cy.findByLabelText(TEXTS.statiske.attachment.leggerVedNaa).should('exist');
        cy.findByLabelText(TEXTS.statiske.attachment.ettersender).should('exist');
        cy.findByLabelText(TEXTS.statiske.attachment.levertTidligere).should('exist');
        cy.findAllByRole('radio').should('have.length', 3);
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/attachment/attachment.spec.ts | Attachment > Display > renders enabled default options, allows selection, and shows descriptions
    it('can select an option', () => {
      cy.findByRole('radiogroup', { name: LABEL }).within(() => {
        cy.findByLabelText(TEXTS.statiske.attachment.leggerVedNaa).should('not.be.checked').check();
        cy.findByLabelText(TEXTS.statiske.attachment.leggerVedNaa).should('be.checked');
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/attachment/attachment.spec.ts | Attachment > Display > renders enabled default options, allows selection, and shows descriptions
    it('renders description', () => {
      cy.withinComponent(LABEL_WITH_DESCRIPTION, () => {
        cy.contains('Dette er en beskrivelse').should('exist');
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/attachment/attachment.spec.ts | Attachment > Display > renders enabled default options, allows selection, and shows descriptions
    it('renders additionalDescription', () => {
      cy.withinComponent(LABEL_WITH_DESCRIPTION, () => {
        cy.contains('Dette er utvidet beskrivelse').should('not.be.visible');
        cy.findByRole('button', { name: 'mer' }).click();
        cy.contains('Dette er utvidet beskrivelse').shouldBeVisible();
      });
    });
  });

  describe('Type other', () => {
    beforeEach(() => {
      cy.visit(`${ANNET_URL}?sub=paper`);
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/attachment/attachment.spec.ts | Attachment > Type other > renders leggerVedNaa and nei options, requires 50-char paper title with no upload controls, and preserves value
    it('renders leggerVedNaa and nei options', () => {
      cy.withinComponent(LABEL_OTHER, () => {
        cy.findByLabelText(TEXTS.statiske.attachment.leggerVedNaa).should('exist');
        cy.findByLabelText(TEXTS.statiske.attachment.nei).should('exist');
        cy.findAllByRole('radio').should('have.length', 2);
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/attachment/attachment.spec.ts | Attachment > Type other > renders leggerVedNaa and nei options, requires 50-char paper title with no upload controls, and preserves value
    it('requires a paper description with the digital title limit and no upload controls', () => {
      cy.findByRole('textbox', { name: TEXTS.statiske.attachment.attachmentTitle }).should('not.exist');
      cy.withinComponent(LABEL_OTHER, () => {
        cy.findByLabelText(TEXTS.statiske.attachment.leggerVedNaa).check();
      });
      cy.findByRole('textbox', { name: TEXTS.statiske.attachment.attachmentTitle }).should('be.visible');
      cy.findByRole('button', { name: TEXTS.statiske.uploadFile.selectFile }).should('not.exist');
      cy.findByRole('button', { name: TEXTS.statiske.attachment.addNewAttachment }).should('not.exist');

      cy.clickNextStep();
      cy.findAllByErrorMessageRequired(TEXTS.statiske.attachment.attachmentTitle).should('have.length', 2);
      cy.clickErrorMessageRequired(TEXTS.statiske.attachment.attachmentTitle);
      cy.findByRole('textbox', { name: TEXTS.statiske.attachment.attachmentTitle })
        .should('have.focus')
        .type('a'.repeat(51));
      cy.findByRole('textbox', { name: TEXTS.statiske.attachment.attachmentTitle })
        .should('have.value', 'a'.repeat(50))
        .clear();
      cy.findByRole('textbox', { name: TEXTS.statiske.attachment.attachmentTitle }).type('Dokumentasjon av utgifter');
      cy.findAllByErrorMessageRequired(TEXTS.statiske.attachment.attachmentTitle).should('have.length', 0);

      cy.clickShowAllSteps();
      cy.findByRole('link', { name: /Oppsummering|Summary/ }).click();
      cy.findByText('Dokumentasjon av utgifter').should('be.visible');
      cy.findByRole('link', { name: 'Annet' }).click();
      cy.findByRole('textbox', { name: TEXTS.statiske.attachment.attachmentTitle }).should(
        'have.value',
        'Dokumentasjon av utgifter',
      );
    });

    // Playwright: packages/fyllut/playwright/e2e/attachment/attachment.spec.ts | Attachment > Type other > clears paper title when switching to nei and back
    it('clears the description when other documentation is no longer selected', () => {
      cy.withinComponent(LABEL_OTHER, () => {
        cy.findByLabelText(TEXTS.statiske.attachment.leggerVedNaa).check();
      });
      cy.findByRole('textbox', { name: TEXTS.statiske.attachment.attachmentTitle }).type('Tidligere beskrivelse');
      cy.withinComponent(LABEL_OTHER, () => {
        cy.findByLabelText(TEXTS.statiske.attachment.nei).check();
      });
      cy.findByRole('textbox', { name: TEXTS.statiske.attachment.attachmentTitle }).should('not.exist');
      cy.withinComponent(LABEL_OTHER, () => {
        cy.findByLabelText(TEXTS.statiske.attachment.leggerVedNaa).check();
      });
      cy.findByRole('textbox', { name: TEXTS.statiske.attachment.attachmentTitle }).should('have.value', '');
    });
  });

  describe('Validation', () => {
    beforeEach(() => {
      cy.visit(`${VALIDERING_URL}?sub=paper`);
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/attachment/attachment.spec.ts | Attachment > Validation > requires only the required attachment and moves focus to its radiogroup
    it('validates required field', () => {
      cy.clickNextStep();
      cy.findAllByErrorMessageRequired(LABEL_REQUIRED).should('have.length', 2);
      cy.clickErrorMessageRequired(LABEL_REQUIRED);
      cy.findByRole('radiogroup', { name: LABEL_REQUIRED }).should('have.focus');
      cy.findByRole('radiogroup', { name: LABEL_REQUIRED }).within(() => {
        cy.findByLabelText(TEXTS.statiske.attachment.leggerVedNaa).check();
      });
      cy.findAllByErrorMessageRequired(LABEL_REQUIRED).should('have.length', 0);
    });

    // Playwright: packages/fyllut/playwright/e2e/attachment/attachment.spec.ts | Attachment > Validation > requires only the required attachment and moves focus to its radiogroup
    it('does not validate when not required', () => {
      cy.clickNextStep();
      cy.findAllByErrorMessageRequired(LABEL_NOT_REQUIRED).should('have.length', 0);
    });
  });

  describe('Translation', () => {
    beforeEach(() => {
      cy.visit(`${VISNING_URL}?sub=paper&lang=en`);
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/attachment/attachment.spec.ts | Attachment > Translation > translates label and description
    it('translates label', () => {
      cy.findByRole('radiogroup', { name: `${LABEL} (en)` }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/attachment/attachment.spec.ts | Attachment > Translation > translates label and description
    it('translates description', () => {
      cy.withinComponent(`${LABEL_WITH_DESCRIPTION} (en)`, () => {
        cy.contains('Dette er en beskrivelse (en)').should('exist');
      });
    });
  });

  describe('Upload-only digital mode', () => {
    beforeEach(() => {
      cy.defaultInterceptsMellomlagring();
      cy.visit(`${UPLOAD_ONLY_URL}?sub=digital`);
      cy.defaultWaits();
      cy.wait('@createMellomlagring').its('response.body.shouldUploadAttachmentsInFyllut').should('eq', true);
      cy.clickSaveAndContinue();
      cy.findByRole('heading', { name: 'Vedlegg' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/attachment/attachment.spec.ts | Attachment > Upload-only digital mode > hides uploadNow selector, uploads and downloads a file, allows direct other upload, and validates required file
    it('does not render uploadNow selector and shows upload button immediately', () => {
      cy.findByRole('radiogroup', { name: 'Vedlegg upload-only' }).should('not.exist');
      getUploadOnlyAttachment().within(() => {
        cy.findByRole('button', { name: TEXTS.statiske.uploadFile.selectFile }).should('exist');
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/attachment/attachment.spec.ts | Attachment > Upload-only digital mode > hides uploadNow selector, uploads and downloads a file, allows direct other upload, and validates required file
    it('downloads uploaded file when clicking file name', () => {
      cy.intercept({
        method: 'POST',
        url: '**/fyllut/api/send-inn/digital-application/*/attachments/*',
      }).as('uploadAttachment');
      cy.intercept({
        method: 'GET',
        url: '**/fyllut/api/send-inn/digital-application/*/attachments/*/*',
      }).as('downloadAttachment');
      getUploadOnlyAttachment().within(() => {
        cy.uploadFile('small-file.txt');
      });
      cy.wait('@uploadAttachment').its('response.statusCode').should('eq', 201);
      getUploadOnlyAttachment().within(() => {
        cy.findByRole('link', { name: 'small-file.txt' }).should('not.have.attr', 'download');
        cy.findByRoleWhenAttached('link', { name: 'small-file.txt' }, 500).click();
      });
      cy.wait('@downloadAttachment', { timeout: 10000 }).its('response.statusCode').should('eq', 200);
    });
  });

  describe('Upload-only digital no login mode', () => {
    beforeEach(() => {
      cy.visit(UPLOAD_ONLY_NOLOGIN_URL);
      cy.defaultWaits();
      navigateToAttachmentsForDigitalNoLogin();
    });

    // Playwright: packages/fyllut/playwright/e2e/attachment/attachment.spec.ts | Attachment > Upload-only digital no-login mode > hides uploadNow selector and shows upload button immediately after ID step
    it('does not render uploadNow selector and shows upload button immediately', () => {
      cy.findByRole('radiogroup', { name: 'Vedlegg upload-only' }).should('not.exist');
      getUploadOnlyAttachment().within(() => {
        cy.findByRole('button', { name: TEXTS.statiske.uploadFile.selectFile }).should('exist');
      });
    });
  });

  describe('Upload-only type other', () => {
    beforeEach(() => {
      cy.defaultInterceptsMellomlagring();
      cy.visit(`${UPLOAD_ONLY_URL}?sub=digital`);
      cy.defaultWaits();
      cy.wait('@createMellomlagring').its('response.body.shouldUploadAttachmentsInFyllut').should('eq', true);
      cy.clickSaveAndContinue();
      cy.findByRole('heading', { name: 'Vedlegg' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/attachment/attachment.spec.ts | Attachment > Upload-only digital mode > hides uploadNow selector, uploads and downloads a file, allows direct other upload, and validates required file
    it('does not render uploadNow selector for other attachment and can upload directly', () => {
      cy.findByRole('radiogroup', { name: 'Annen dokumentasjon upload-only' }).should('not.exist');
      getUploadOnlyOtherAttachment().within(() => {
        cy.findByLabelText(TEXTS.statiske.attachment.attachmentTitle).type('Direkte opplasting');
        cy.uploadFile('test.txt');
      });
      cy.findByText('Direkte opplasting').should('exist');
      cy.findByText('test.txt').should('exist');
    });
  });

  describe('Upload-only validation', () => {
    beforeEach(() => {
      cy.defaultInterceptsMellomlagring();
      cy.visit(`${UPLOAD_ONLY_URL}?sub=digital`);
      cy.defaultWaits();
      cy.wait('@createMellomlagring').its('response.body.shouldUploadAttachmentsInFyllut').should('eq', true);
      cy.clickSaveAndContinue();
      cy.findByRole('heading', { name: 'Vedlegg' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/attachment/attachment.spec.ts | Attachment > Upload-only digital mode > hides uploadNow selector, uploads and downloads a file, allows direct other upload, and validates required file
    it('requires uploaded file even when selector is hidden', () => {
      cy.clickSaveAndContinue();
      cy.findAllByText('Du må laste opp fil: Vedlegg upload-only').should('have.length', 2);
    });
  });
});
