import { requestUtil } from '@navikt/skjemadigitalisering-shared-backend';
import {
  normalizeAttachmentCodeFilter,
  ResponseError,
  sendinnLanguageUtils,
} from '@navikt/skjemadigitalisering-shared-domain';
import { Request, Response } from 'express';
import { sendinnFormService } from '../../services';

const getForm = async (req: Request, res: Response) => {
  const formPath = requestUtil.getStringParam(req, 'formPath')!;
  const language = requestUtil.getStringQuery(req, 'lang', true) ?? 'nb';
  if (!sendinnLanguageUtils.isSupportedLanguage(language)) {
    throw new ResponseError('BAD_REQUEST', 'Unsupported language');
  }
  const filter = requestUtil.getStringArrayQuery(req, 'filter', true);

  const result = await sendinnFormService.getForm({
    formPath,
    language,
    attachmentFilter: normalizeAttachmentCodeFilter(filter),
  });
  res.setHeader('Cache-Control', 'no-store');
  res.json(result);
};

export { getForm };
