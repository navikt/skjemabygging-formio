import { defineSpecMocks } from '../../../../../../mocks/server/defineSpecMocks';
import { dataFetcherForm, dataFetcherTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: dataFetcherForm(), translations: dataFetcherTranslations() }],
  scenarios: {
    'no-activities': {
      'registerData.activities': { json: [] },
    },
    'activities-fail': {
      'registerData.activities': { status: 500, json: { message: 'Internal server error' } },
    },
  },
});
