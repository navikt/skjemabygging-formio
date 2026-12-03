import type { SpecData } from '../../../types';
import { bankAccountForm, bankAccountTranslations } from './bankAccountForm';

const specData: SpecData = {
  forms: [{ form: bankAccountForm(), translations: bankAccountTranslations() }],
};

export default specData;
