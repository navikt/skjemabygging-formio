import type { SpecData } from '../../../types';
import { datePickerForm, datePickerTranslations } from './datePickerForm';

const specData: SpecData = {
  forms: [{ form: datePickerForm(), translations: datePickerTranslations() }],
};

export default specData;
