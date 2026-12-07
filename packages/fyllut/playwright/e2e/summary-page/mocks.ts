import { defineSpecMocks, draft } from '@mocks/builders';
import {
  summaryPageComponentsForm,
  summaryPageComponentsTranslations,
  summaryPageDownloadForm,
  summaryPageDownloadTranslations,
} from './form';

const componentsForm = summaryPageComponentsForm();
const UNFINISHED_SUMMARY_DRAFT_ID = '5b2d0001-76d7-4ebd-90d4-34448ebcccc9';

export default defineSpecMocks({
  forms: [
    { form: summaryPageDownloadForm(), translations: summaryPageDownloadTranslations() },
    { form: componentsForm, translations: summaryPageComponentsTranslations() },
  ],
  drafts: [
    draft(componentsForm, {
      innsendingsId: UNFINISHED_SUMMARY_DRAFT_ID,
      submission: { data: {} },
    }),
  ],
});

export { UNFINISHED_SUMMARY_DRAFT_ID };
