import { createSharedFrontendConfig } from '@navikt/skjemadigitalisering-shared-backend';
import { SendinnFrontendConfig } from '@navikt/skjemadigitalisering-shared-domain';
import { Request, Response } from 'express';
import { config as appConfig } from '../../config/config';

const frontendConfig: SendinnFrontendConfig = {
  ...createSharedFrontendConfig({
    naisClusterName: appConfig.naisClusterName,
    featureToggles: {},
    loggerConfig: { enabled: true, logLevel: 'info', browserOnly: appConfig.isDevelopment },
    isDevelopment: appConfig.isDevelopment,
  }),
  fyllutEttersendingUrl: appConfig.fyllutEttersendingUrl,
};

const config = {
  get: (_req: Request, res: Response) => {
    res.json(frontendConfig);
  },
};

export default config;
