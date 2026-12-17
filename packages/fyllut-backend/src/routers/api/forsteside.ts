import { correlator } from '@navikt/skjemadigitalisering-shared-backend';
import {
  CoverPageRequestBody,
  CoverPageType,
  ResponseError,
  validatorUtils,
} from '@navikt/skjemadigitalisering-shared-domain';
import { NextFunction, Request, Response } from 'express';
import { config } from '../../config/config';
import { logger } from '../../logger';
import { appMetrics } from '../../services';
import { LogMetadata } from '../../types/log';

const { skjemabyggingProxyUrl } = config;

/**
 * @deprecated This is the old endpoint used by fyllut-ettersending. Will be deleted when remove fyllut-ettersending.
 */
const forsteside = {
  post: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const requestBody = req.body as CoverPageRequestBody;
      if (requestBody.foerstesidetype === 'SKJEMA') {
        logger.warn(`Unexpected foerstesidetype SKJEMA (navSkjemaId=${requestBody.navSkjemaId}).`);
      }
      const forsteside = await validateForstesideRequest(requestBody);
      const response = await forstesideRequest(req, JSON.stringify(forsteside));
      logForsteside(requestBody, response, {
        fyllutRequestPath: req.path,
      });
      appMetrics.paperSubmissionsCounter.increment({ source: resolveSource(requestBody.foerstesidetype) });
      res.contentType('application/json');
      res.send(response);
    } catch (e) {
      next(e);
    }
  },
};

const resolveSource = (type?: CoverPageType) => {
  if (type) {
    switch (type) {
      case 'ETTERSENDELSE':
        return 'ettersending';
      case 'LOESPOST':
        return 'lospost';
    }
  }
  return '-';
};

const validateForstesideRequest = async (forsteside: CoverPageRequestBody) => {
  if (forsteside.ukjentBrukerPersoninfo && !validatorUtils.isValidCoverPageValue(forsteside.ukjentBrukerPersoninfo)) {
    throw new ResponseError('BAD_REQUEST', 'Unknown user information contains invalid characters.');
  }

  if (!forsteside.adresse && !forsteside.netsPostboks) {
    forsteside.netsPostboks = '1400';
  }

  if (forsteside.spraakkode && forsteside.spraakkode.match(/-/)) {
    switch (forsteside.spraakkode) {
      case 'nn-NO':
        forsteside.spraakkode = 'NN';
        break;
      case 'nb-NO':
        forsteside.spraakkode = 'NB';
        break;
      default:
        forsteside.spraakkode = 'EN';
        break;
    }
  } else if (forsteside.spraakkode) {
    forsteside.spraakkode = forsteside.spraakkode.toUpperCase();
  }

  return forsteside;
};

const forstesideRequest = async (req: Request, body?: BodyInit) => {
  const response = await fetch(`${skjemabyggingProxyUrl}/foersteside`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${req.headers.AzureAccessToken}`,
      'x-correlation-id': correlator.getId(),
    } as HeadersInit,
    body,
  });

  if (response.ok) {
    return response.text();
  }

  await response.body?.cancel().catch(() => {
    // A failed response stream must not override the received HTTP status.
  });
  const errorCode = response.status === 400 ? 'BAD_REQUEST' : 'INTERNAL_SERVER_ERROR';
  const message = 'Feil ved generering av førsteside';
  throw new ResponseError(errorCode, message, correlator.getId(), message);
};

const logForsteside = (forsteside: CoverPageRequestBody, response: any, logMeta: LogMetadata) => {
  logger.info('Download cover page', {
    ...logMeta,
    loepenummer: JSON.parse(response).loepenummer,
    foerstesidetype: forsteside.foerstesidetype,
    skjemanummer: forsteside.navSkjemaId,
    tema: forsteside.tema,
    enhetsnummer: forsteside.enhetsnummer,
    spraakkode: forsteside.spraakkode,
  });
};

export default forsteside;

export { validateForstesideRequest };
