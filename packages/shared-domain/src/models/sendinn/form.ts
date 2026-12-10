import { Form } from '../forms-api-form';
import { FormsApiTranslationMap, TranslationLang } from '../translation';

type SendinnEnabledSubmissionMethod = 'paper' | 'digitalnologin';
type SendinnSubmissionMethod = SendinnEnabledSubmissionMethod | 'digital';

interface SendinnFormRequest {
  formPath: string;
  revision?: number;
  language: TranslationLang;
  attachmentFilter: readonly string[];
}

interface SendinnFormResult {
  form: Form;
  languages: TranslationLang[];
  language: TranslationLang;
  translations: FormsApiTranslationMap;
  attachmentFilter: string[];
  submissionMethods: SendinnSubmissionMethod[];
}

export type { SendinnEnabledSubmissionMethod, SendinnFormRequest, SendinnFormResult, SendinnSubmissionMethod };
