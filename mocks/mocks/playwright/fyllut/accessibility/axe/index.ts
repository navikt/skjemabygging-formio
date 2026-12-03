import type { SpecData } from '../../../types';
import { axeForm, axeTranslations } from './axeForm';

const specData: SpecData = {
  forms: [{ form: axeForm(), translations: axeTranslations() }],
};

export default specData;
