import {
  convertToSendinnPaperForm,
  ResponseError,
  SendinnEnabledSubmissionMethod,
  SendinnFormRequest,
  SendinnFormResult,
  sendinnSubmissionMethodUtils,
} from '@navikt/skjemadigitalisering-shared-domain';
import { ContentService } from '../content';
import { addTranslationDefaults } from '../translation/translationMapper';

interface SendinnFormService {
  getForm: (request: SendinnFormRequest) => Promise<SendinnFormResult>;
}

const createSendinnFormService = ({
  contentService,
  enabledSubmissionMethods,
}: {
  contentService: Pick<ContentService, 'getForm' | 'getTranslations'>;
  enabledSubmissionMethods: readonly SendinnEnabledSubmissionMethod[];
}): SendinnFormService => {
  const getForm: SendinnFormService['getForm'] = async ({ formPath, revision, language, attachmentFilter }) => {
    const source = await contentService.getForm({ formPath, revision });
    if (source.path !== formPath) {
      throw new ResponseError('SERVICE_UNAVAILABLE', 'Invalid form identity');
    }
    const subsequentSubmissionTypes = source.properties.subsequentSubmissionTypes;
    if (
      sendinnSubmissionMethodUtils.resolveAvailableMethods(
        subsequentSubmissionTypes,
        sendinnSubmissionMethodUtils.allEnabledMethods,
      ).length === 0
    ) {
      throw new ResponseError('NOT_FOUND', 'Subsequent submission is unavailable');
    }
    const submissionMethods = sendinnSubmissionMethodUtils.resolveAvailableMethods(
      subsequentSubmissionTypes,
      enabledSubmissionMethods,
    );

    const languages = source.languages;
    if (!languages?.includes('nb')) {
      throw new ResponseError('SERVICE_UNAVAILABLE', 'Invalid form language metadata');
    }
    const selectedLanguage = languages.includes(language) ? language : 'nb';
    const formTranslations = await (async () => {
      if (selectedLanguage === 'nb') return {};
      try {
        return await contentService.getTranslations({ formPath, languageCode: selectedLanguage });
      } catch (error) {
        if (error instanceof ResponseError && error.errorCode === 'NOT_FOUND') {
          throw new ResponseError('SERVICE_UNAVAILABLE', 'Unable to load form translations', error.correlationId);
        }
        throw error;
      }
    })();

    return {
      form: convertToSendinnPaperForm(source, { attachmentFilter }),
      languages,
      language: selectedLanguage,
      translations: addTranslationDefaults(formTranslations),
      attachmentFilter: [...attachmentFilter],
      submissionMethods,
    };
  };

  return { getForm };
};

export { createSendinnFormService };
export type { SendinnFormService };
