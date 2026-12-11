import { SubmissionMethod } from '../form';
import { Form } from '../forms-api-form';
import { FormsApiTranslationMap, TranslationLang } from '../translation';

type SendinnSubmissionMethod = Exclude<SubmissionMethod, 'papernocoverpage'>;
type SendinnEnabledSubmissionMethod = Extract<SubmissionMethod, 'paper' | 'digitalnologin'>;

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
