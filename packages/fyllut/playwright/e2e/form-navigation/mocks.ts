import { defineSpecMocks, draft } from '@mocks/builders';
import {
  formNavigationAttachmentsForm,
  formNavigationCypress101Form,
  formNavigationDigitalForm,
  formNavigationDigitalNoAttachmentsForm,
  formNavigationDigitalNoLoginForm,
  formNavigationNoneForm,
  formNavigationPaperForm,
  formNavigationPaperNoCoverPageDigitalForm,
  formNavigationPaperNoCoverPageForm,
  formNavigationPaperNoCoverPagePaperForm,
  translationsFor,
} from './form';

const paperForm = formNavigationPaperForm();
const digitalForm = formNavigationDigitalForm();
const digitalNoAttachmentsForm = formNavigationDigitalNoAttachmentsForm();
const digitalNoLoginForm = formNavigationDigitalNoLoginForm();
const noneForm = formNavigationNoneForm();
const attachmentsForm = formNavigationAttachmentsForm();
const paperNoCoverPageForm = formNavigationPaperNoCoverPageForm();
const paperNoCoverPagePaperForm = formNavigationPaperNoCoverPagePaperForm();
const paperNoCoverPageDigitalForm = formNavigationPaperNoCoverPageDigitalForm();
const cypress101Form = formNavigationCypress101Form();

export default defineSpecMocks({
  forms: [
    paperForm,
    digitalForm,
    digitalNoAttachmentsForm,
    digitalNoLoginForm,
    noneForm,
    attachmentsForm,
    paperNoCoverPageForm,
    paperNoCoverPagePaperForm,
    paperNoCoverPageDigitalForm,
    cypress101Form,
  ].map((form) => ({ form, translations: translationsFor(form) })),
  drafts: [
    draft(digitalForm, {
      innsendingsId: '75eedb4c-1253-44d8-9fde-3648f4bb1878',
      language: 'nb-NO',
      submission: { data: { tekstfelt: 'test' } },
      endretDato: '2023-08-30T12:33:30.399543+02:00',
    }),
  ],
});
