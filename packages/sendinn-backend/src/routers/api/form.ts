import { requestUtil } from '@navikt/skjemadigitalisering-shared-backend';
import {
  normalizeAttachmentCodeFilter,
  ResponseError,
  sendinnLanguageUtils,
} from '@navikt/skjemadigitalisering-shared-domain';
import { Request, Response } from 'express';
import { config } from '../../config/config';
import { sendinnFormService } from '../../services';

const getForm = async (req: Request, res: Response) => {
  const formPath = requestUtil.getStringParam(req, 'formPath')!;
  const language = requestUtil.getStringQuery(req, 'lang', true) ?? 'nb';
  if (!sendinnLanguageUtils.isSupportedLanguage(language)) {
    throw new ResponseError('BAD_REQUEST', 'Unsupported language');
  }
  const filter = requestUtil.getStringArrayQuery(req, 'filter', true);
  // Like Fyllut prod, which serves static forms, a published source ignores the revision in the page URL.
  const revision = config.contentSource === 'latest' ? requestUtil.getStringQuery(req, 'revision', true) : undefined;

  const result = await sendinnFormService.getForm({
    formPath,
    revision: revision ? parseInt(revision) || undefined : undefined,
    language,
    attachmentFilter: normalizeAttachmentCodeFilter(filter),
  });
  res.json(result);
};

export { getForm };
