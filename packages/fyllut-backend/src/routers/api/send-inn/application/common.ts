import { ApplicationType, requestUtil } from '@navikt/skjemadigitalisering-shared-backend';
import { Submission, SubmissionMethod, TranslationLang } from '@navikt/skjemadigitalisering-shared-domain';
import { Request } from 'express';
import { applicationSubmissionService, formService, translationService } from '../../../../services';

export const generatePdfAndSubmit = async (
  type: ApplicationType,
  req: Request,
  innsendingsId: string,
  accessToken: string,
) => {
  const { formPath, submission, language, revision, submissionMethod } = req.body as {
    formPath: string;
    revision?: number;
    submission: Submission;
    language: TranslationLang;
    submissionMethod?: SubmissionMethod;
  };

  const form = await formService.getForm({
    formPath,
    revision: revision,
    select: ['skjemanummer', 'title', 'path', 'properties', 'components', 'publicationId', 'revision', 'status'],
  });
  const translations = await translationService.getTranslations({
    formPath,
    languageCodes: [language],
  });

  return await applicationSubmissionService.submit({
    type,
    form,
    translations,
    submission,
    language,
    submissionMethod,
    innsendingsId,
    accessToken,
    pdfAccessToken: requestUtil.getPdfAccessToken(req),
    logMeta: {
      innsendingsId,
      skjemanummer: form?.properties?.skjemanummer,
      language,
      fyllutRequestPath: req.path,
    },
  });
};
