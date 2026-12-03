import type { SpecData } from '../../../types';
import createdWithoutPersonData from './drafts/created-without-person-data.json';
import resumedWithIdentity from './drafts/resumed-with-identity.json';
import { yourInformationForm, yourInformationTranslations } from './yourInformationForm';

const specData: SpecData = {
  forms: [{ form: yourInformationForm(), translations: yourInformationTranslations() }],
  drafts: [createdWithoutPersonData, resumedWithIdentity],
};

export default specData;
