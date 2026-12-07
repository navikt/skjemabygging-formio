import { defineSpecMocks, draft } from '@mocks/builders';
import { dataFetcherForm, dataFetcherTranslations } from './forms/datafetcher';
import { dataFetcherAnnetForm, dataFetcherAnnetTranslations } from './forms/datafetcherannet';
import {
  dataFetcherCheckConditionForm,
  dataFetcherCheckConditionTranslations,
} from './forms/datafetchercheckcondition';
import { dataFetcherContainerForm, dataFetcherContainerTranslations } from './forms/datafetchercontainer';
import { dataFetcherDisplayForm, dataFetcherDisplayTranslations } from './forms/datafetcherdisplay';

const ENGLISH_DRAFT_ID = '00000000-0000-4000-8000-000000000002';

const twoActivities = [
  { tekst: 'Utdanning', id: 'a1', type: 'UTDANNING' },
  { tekst: 'Helsefremmende tiltak', id: 'a2', type: 'HELSE' },
];

const displayForm = dataFetcherDisplayForm();

export default defineSpecMocks({
  forms: [
    { form: dataFetcherForm(), translations: dataFetcherTranslations() },
    { form: displayForm, translations: dataFetcherDisplayTranslations() },
    { form: dataFetcherContainerForm(), translations: dataFetcherContainerTranslations() },
    { form: dataFetcherAnnetForm(), translations: dataFetcherAnnetTranslations() },
    { form: dataFetcherCheckConditionForm(), translations: dataFetcherCheckConditionTranslations() },
  ],
  drafts: [
    draft(displayForm, {
      innsendingsId: ENGLISH_DRAFT_ID,
      language: 'en',
      submission: { data: {} },
    }),
  ],
  endpoints: {
    'registerData.activities': {
      'two-activities': {
        json: twoActivities,
      },
    },
  },
});

export { ENGLISH_DRAFT_ID };
