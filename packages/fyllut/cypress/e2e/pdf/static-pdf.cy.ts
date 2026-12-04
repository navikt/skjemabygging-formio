import { expect } from 'chai';

describe('Static PDF', () => {
  const visitStaticPdfPage = (search = '') => {
    cy.visit(`/fyllut/pdfstatic/pdf${search}`);
    cy.defaultWaits();
    cy.wait('@getStaticPdf');
  };

  before(() => {
    cy.configMocksServer();
  });

  beforeEach(() => {
    cy.defaultIntercepts();
    cy.mocksRestoreRouteVariants();
    cy.intercept('GET', '/fyllut/api/forms/pdfstatic/static-pdfs').as('getStaticPdf');
    cy.intercept('POST', '/fyllut/api/forms/pdfstatic/static-pdfs/*').as('download');
    cy.visit('/fyllut/pdfstatic/pdf');
    cy.defaultWaits();
    cy.wait('@getStaticPdf');
  });

  // Playwright: packages/fyllut/playwright/e2e/pdf/static-pdf/static-pdf.spec.ts | Static PDF > downloads the pdf with the national identity number and the selected attachment
  it('should be possible to download pdf with social security number', () => {
    visitStaticPdfPage();

    cy.findByRole('textbox', { name: /Fødselsnummer eller d-nummer/ }).type('22015614475');
    cy.findByRole('checkbox', { name: /Vedlegg 1/ }).click();

    cy.findByRole('link', { name: /Fortsett/ }).click();

    cy.findByRole('button', { name: /Last ned skjema/ }).click();

    cy.wait('@download').then((interception) => {
      expect(interception.request.body?.languageCode).to.eq('nb');
      expect(interception.request.body?.type).to.be.undefined;
      expect(interception.request.body?.attachments[0]).to.eq('vedlegg1');
      expect(interception.request.body?.user?.nationalIdentityNumber).to.eq('22015614475');

      expect(interception.response.statusCode).to.eq(200);
      expect(interception.response.body?.pdfBase64, 'PDF base64 exists').to.be.a('string');
    });
  });

  // Playwright: packages/fyllut/playwright/e2e/pdf/static-pdf/static-pdf.spec.ts | Static PDF > Backend routing > returns 404 for normal fill-in routes when the form only supports static pdf
  it('returns 404 for normal fill-in routes when the form only supports static pdf', () => {
    cy.skipIfNoIncludeDistTests();

    cy.request({ url: '/fyllut/pdfstatic', failOnStatusCode: false }).its('status').should('eq', 404);
  });

  // Playwright: packages/fyllut/playwright/e2e/pdf/static-pdf/static-pdf.spec.ts | Static PDF > downloads the pdf with name, address and the selected attachments
  it('should be possible to download pdf with name and address', () => {
    visitStaticPdfPage();

    cy.findByRole('radio', { name: /Person som ikke har fødselsnummer eller d-nummer/ }).click();

    cy.findByRole('textbox', { name: /Fornavn/ }).type('Ola');
    cy.findByRole('textbox', { name: /Etternavn/ }).type('Nordmann');
    cy.findByRole('textbox', { name: /Vegadresse/ }).type('Fyrstikkalléen 1');
    cy.findByRole('textbox', { name: /Postnummer/ }).type('0661');
    cy.findByRole('textbox', { name: /Poststed/ }).type('Oslo');

    cy.findByRole('checkbox', { name: /Vedlegg 1/ }).click();
    cy.findByRole('checkbox', { name: /Vedlegg 2/ }).click();

    cy.findByRole('link', { name: /Fortsett/ }).click();

    cy.findByRole('button', { name: /Last ned skjema/ }).click();

    cy.wait('@download').then((interception) => {
      expect(interception.request.body?.languageCode).to.eq('nb');
      expect(interception.request.body?.attachments[0]).to.eq('vedlegg1');
      expect(interception.request.body?.attachments[1]).to.eq('vedlegg2');

      expect(interception.request.body?.user?.firstName).to.eq('Ola');
      expect(interception.request.body?.user?.surname).to.eq('Nordmann');
      expect(interception.request.body?.user?.address?.streetAddress).to.eq('Fyrstikkalléen 1');
      expect(interception.request.body?.user?.address?.postalName).to.eq('Oslo');
      expect(interception.request.body?.user?.address?.postalCode).to.eq('0661');
      expect(interception.request.body?.user?.address?.country?.value).to.eq('NO');

      expect(interception.response.statusCode).to.eq(200);
      expect(interception.response.body?.pdfBase64, 'PDF base64 exists').to.be.a('string');
    });
  });

  // Playwright: packages/fyllut/playwright/e2e/pdf/static-pdf/static-pdf.spec.ts | Static PDF > downloads the pdf without attachments when none are selected
  it('should be possible to continue and download pdf without selecting attachments', () => {
    visitStaticPdfPage();

    cy.findByRole('textbox', { name: /Fødselsnummer eller d-nummer/ }).type('22015614475');
    cy.findByRole('checkbox', { name: /Vedlegg 1/ }).should('exist');
    cy.findByRole('checkbox', { name: /Vedlegg 2/ }).should('exist');

    cy.findByRole('link', { name: /Fortsett/ }).click();
    cy.findByRole('button', { name: /Last ned skjema/ }).click();

    cy.wait('@download').then((interception) => {
      expect(interception.request.body?.languageCode).to.eq('nb');
      expect(interception.request.body?.attachments ?? []).to.have.length(0);
      expect(interception.request.body?.user?.nationalIdentityNumber).to.eq('22015614475');

      expect(interception.response.statusCode).to.eq(200);
      expect(interception.response.body?.pdfBase64, 'PDF base64 exists').to.be.a('string');
    });
  });

  // Playwright: packages/fyllut/playwright/e2e/pdf/static-pdf/static-pdf.spec.ts | Static PDF > shows all attachments when filter is empty
  it('shows all attachments when filter is empty', () => {
    visitStaticPdfPage('?filter=');

    cy.findByRole('checkbox', { name: /Vedlegg 1/ }).should('exist');
    cy.findByRole('checkbox', { name: /Vedlegg 2/ }).should('exist');
  });

  // Playwright: packages/fyllut/playwright/e2e/pdf/static-pdf/static-pdf.spec.ts | Static PDF > shows only the matching attachment for a single filter code
  it('shows only the matching attachment for a single filter code', () => {
    visitStaticPdfPage('?filter=R4');

    cy.findByRole('checkbox', { name: /Vedlegg 1/ }).should('exist');
    cy.findByRole('checkbox', { name: /Vedlegg 2/ }).should('not.exist');
  });

  // Playwright: packages/fyllut/playwright/e2e/pdf/static-pdf/static-pdf.spec.ts | Static PDF > shows all matching attachments for multiple filter codes and ignores whitespace
  it('shows all matching attachments for multiple filter codes and ignores whitespace', () => {
    visitStaticPdfPage('?filter=%20R4%20,%20,%20K2%20');

    cy.findByRole('checkbox', { name: /Vedlegg 1/ }).should('exist');
    cy.findByRole('checkbox', { name: /Vedlegg 2/ }).should('exist');
  });

  // Playwright: packages/fyllut/playwright/e2e/pdf/static-pdf/static-pdf.spec.ts | Static PDF > ignores unknown filter codes
  it('ignores unknown filter codes', () => {
    visitStaticPdfPage('?filter=R4,ZZ');

    cy.findByRole('checkbox', { name: /Vedlegg 1/ }).should('exist');
    cy.findByRole('checkbox', { name: /Vedlegg 2/ }).should('not.exist');
  });

  // Playwright: packages/fyllut/playwright/e2e/pdf/static-pdf/static-pdf.spec.ts | Static PDF > downloads static pdf when no attachments match the filter
  it('downloads static pdf when no attachments match the filter', () => {
    visitStaticPdfPage('?filter=ZZ');

    cy.findByRole('textbox', { name: /Fødselsnummer eller d-nummer/ }).type('22015614475');
    cy.findByRole('checkbox', { name: /Vedlegg 1/ }).should('not.exist');
    cy.findByRole('checkbox', { name: /Vedlegg 2/ }).should('not.exist');

    cy.findByRole('link', { name: /Fortsett/ }).click();
    cy.findByRole('button', { name: /Last ned skjema/ }).click();

    cy.wait('@download').then((interception) => {
      expect(interception.request.body?.attachments ?? []).to.have.length(0);
      expect(interception.request.body?.user?.nationalIdentityNumber).to.eq('22015614475');

      expect(interception.response.statusCode).to.eq(200);
      expect(interception.response.body?.pdfBase64, 'PDF base64 exists').to.be.a('string');
    });
  });

  // Playwright: packages/fyllut/playwright/e2e/pdf/static-pdf/static-pdf.spec.ts | Static PDF > supports ettersending after selecting an attachment
  it('supports ettersending after selecting an attachment', () => {
    cy.mocksUseRouteVariant('foersteside:success-tc08c-static-pdf-ettersending');
    visitStaticPdfPage('?type=ettersending');

    cy.findByRole('heading', { name: 'Ettersend dokumentasjon', level: 2 }).should('be.visible');
    cy.findByRole('textbox', { name: /Fødselsnummer eller d-nummer/ }).type('22015614475');
    cy.findByRole('link', { name: /Fortsett/ }).click();
    cy.findByRole('link', { name: 'Du må fylle ut: Vedlegg' }).should('exist');
    cy.findAllByText('Du må fylle ut: Vedlegg').should('have.length', 2);

    cy.findByRole('checkbox', { name: /Vedlegg 1/ }).click();
    cy.findByRole('link', { name: /Fortsett/ }).click();
    cy.findByRole('button', { name: /Last ned skjema/ }).click();

    cy.wait('@download').then((interception) => {
      expect(interception.request.body?.type).to.eq('ETTERSENDELSE');
      expect(interception.response.statusCode).to.eq(200);
      expect(interception.response.body?.pdfBase64, 'PDF base64 exists').to.be.a('string');
    });
    cy.findByText(/Fyll ut skjema. Husk å signere til slutt./).should('not.exist');
  });

  // Playwright: packages/fyllut/playwright/e2e/pdf/static-pdf/static-pdf.spec.ts | Static PDF > moves ettersending to the not found page when no attachment matches the filter
  it('returns 404 for ettersending when no attachment is selectable', () => {
    visitStaticPdfPage('?type=ettersending&filter=ZZ');

    cy.url().should('include', '/404');
  });
});
