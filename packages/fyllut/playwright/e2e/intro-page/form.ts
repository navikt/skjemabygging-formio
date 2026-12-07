import {
  attachment,
  form,
  formIntroPage,
  formProperties,
  htmlElement,
  panel,
  textField,
  yourInformation,
} from '@mocks/builders/form';

const introPagePaperForm = () =>
  form({
    title: 'Intro page paper form',
    formNumber: 'INTRO-PAGE-PAPER',
    path: 'intropagepaper',
    components: [
      panel({
        key: 'dineOpplysninger',
        title: 'Dine opplysninger',
        components: [textField({ label: 'Tekstfelt', validate: { required: true } })],
      }),
    ],
    properties: formProperties({ formNumber: 'INTRO-PAGE-PAPER', submissionTypes: ['PAPER'] }),
  });

const introPageDigitalNoLoginDeadlineForm = () =>
  form({
    title: 'Uinnlogget søknad',
    formNumber: 'TST 19-81.07',
    path: 'intropagedigitalnologindeadline',
    components: [
      panel({
        title: 'Veiledning',
        key: 'veiledning',
        components: [htmlElement({ key: 'veiledningstekst', content: 'Her kan du søke om støtte til utgiftene.' })],
      }),
      panel({
        title: 'Dine opplysninger',
        key: 'personopplysninger',
        components: [yourInformation()],
      }),
    ],
    properties: formProperties({
      formNumber: 'TST 19-81.07',
      submissionTypes: ['PAPER', 'DIGITAL', 'DIGITAL_NO_LOGIN'],
    }),
  });

const introPageOnlyPaperNoCoverPageForm = () =>
  form({
    title: 'Submission Type: Paper No Cover Page',
    formNumber: 'intropageonlypapernocoverpage',
    path: 'intropageonlypapernocoverpage',
    components: [
      panel({
        key: 'dineOpplysninger',
        title: 'Dine opplysninger',
        components: [textField({ label: 'Tekstfelt' })],
      }),
    ],
    properties: formProperties({
      formNumber: 'intropageonlypapernocoverpage',
      submissionTypes: ['PAPER_NO_COVER_PAGE'],
    }),
    introPage: formIntroPage({ enabled: false }),
  });

const introPageMultipleSubTypesForm = () =>
  form({
    title: 'Paper, digital and paper-no-cover-page',
    formNumber: 'intropagemultiplesubtypes',
    path: 'intropagemultiplesubtypes',
    components: [
      panel({
        key: 'dineOpplysninger',
        title: 'Dine opplysninger',
        components: [textField({ label: 'Navn' })],
      }),
    ],
    properties: formProperties({
      formNumber: 'intropagemultiplesubtypes',
      submissionTypes: ['PAPER', 'DIGITAL', 'PAPER_NO_COVER_PAGE'],
    }),
  });

const introPagePaperNoCoverPageStaticPdfForm = () =>
  form({
    title: 'Submission Type: Static PDF and Paper No Cover Page',
    formNumber: 'intropagepapernocoverpagestaticpdf',
    path: 'intropagepapernocoverpagestaticpdf',
    components: [
      panel({
        key: 'dineOpplysninger',
        title: 'Dine opplysninger',
        components: [
          textField({ label: 'Tekstfelt' }),
          attachment({ key: 'vedlegg1', label: 'Vedlegg 1', description: 'Beskrivelse 1' }),
        ],
      }),
    ],
    properties: formProperties({
      formNumber: 'intropagepapernocoverpagestaticpdf',
      submissionTypes: ['STATIC_PDF', 'PAPER_NO_COVER_PAGE'],
    }),
  });

export {
  introPageDigitalNoLoginDeadlineForm,
  introPageMultipleSubTypesForm,
  introPageOnlyPaperNoCoverPageForm,
  introPagePaperForm,
  introPagePaperNoCoverPageStaticPdfForm,
};
