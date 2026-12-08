import { defineSpecMocks } from '@mocks/builders';
import {
  organizationNumberCoverPageForm,
  organizationNumberCoverPageTranslations,
} from './forms/coverpageorganizationnumber';
import { personCoverPageForm, personCoverPageTranslations } from './forms/coverpageperson';
import { unknownPersonCoverPageForm, unknownPersonCoverPageTranslations } from './forms/coverpageunknownperson';

export default defineSpecMocks({
  forms: [
    { form: personCoverPageForm(), translations: personCoverPageTranslations() },
    { form: organizationNumberCoverPageForm(), translations: organizationNumberCoverPageTranslations() },
    { form: unknownPersonCoverPageForm(), translations: unknownPersonCoverPageTranslations() },
  ],
});
