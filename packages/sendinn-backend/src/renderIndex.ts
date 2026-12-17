import { renderIndexHtml } from '@navikt/skjemadigitalisering-shared-backend';
import {
  type LegacyRedirectTarget,
  sendinnEntryUtils,
  sendinnLanguageUtils,
} from '@navikt/skjemadigitalisering-shared-domain';
import { NextFunction, Request, Response } from 'express';
import { config } from './config/config';
import { decorator, idportenAuth } from './services';

const getQuery = (url: string) => {
  const queryIndex = url.indexOf('?');
  return queryIndex === -1 ? '' : url.slice(queryIndex);
};

const getPublicUrl = (req: Request, returnPath: string) =>
  config.isDevelopment ? `http://localhost:${config.port}${returnPath}` : `https://${req.get('host')}${returnPath}`;

const legacyTargetUrls: Record<LegacyRedirectTarget, string> = {
  sendInnFrontend: config.sendInnFrontendUrl,
  fyllutEttersending: config.fyllutEttersendingUrl,
};

const renderIndex = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = getQuery(req.url);
    const searchParams = new URLSearchParams(query);
    const entry = sendinnEntryUtils.redirectUnreleased(
      sendinnEntryUtils.resolveEntry(req.path, searchParams),
      config.journeys,
    );
    if (entry.journey === 'legacyRedirect') {
      return res.redirect(307, `${legacyTargetUrls[entry.target]}${entry.path}${query}`);
    }

    const returnPath = `${config.basePath}${req.path === '/' ? '' : req.path}${query}`;

    if (sendinnEntryUtils.requiresLogin(entry) && !(await idportenAuth.authenticate(req))) {
      return res.redirect(sendinnEntryUtils.createLoginUrl(returnPath));
    }

    renderIndexHtml(res, {
      decoratorFragments: await decorator.getDecorator({
        redirectToUrl: getPublicUrl(req, returnPath),
        language: sendinnLanguageUtils.getSelectedLanguage(searchParams),
      }),
      statusCode: entry.journey === 'unavailable' ? 404 : 200,
    });
  } catch (error) {
    next(error);
  }
};

export default renderIndex;
