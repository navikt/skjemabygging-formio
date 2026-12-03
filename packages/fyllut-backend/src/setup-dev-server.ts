import cookieParser from 'cookie-parser';
import { Express, NextFunction, Request, Response, Router } from 'express';
import { FyllutBackendConfig } from './config/types';
import { logger } from './logger';
import { QueryParamSub } from './types/custom';

const DEV_ACCESS_COOKIE = 'fyllut-dev-access';

// 155.55.* is Navs public IP range. Also includes the private IP range used by our
// internal network (10.*), and localhost. Takes the IPv6 prefix ::ffff: into account.
// FIXME This ip range is probably not correct anymore
const isNavIp = (ip: string) => /^(::ffff:)?(155\.55\.|10\.|127\.)/.test(ip);
const isFormPath = (value: string) => /^\w*$/.test(value);

export const setupDevServer = (expressApp: Express, fyllutRouter: Router, config: FyllutBackendConfig) => {
  logger.info('Server setup dev');

  expressApp.all('*path', (req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Robots-Tag', 'noindex');
    next();
  });

  const urlWithSearchParams = (url: string, sub?: QueryParamSub, revision?: string) => {
    const searchParams = new URLSearchParams();
    if (sub) searchParams.set('sub', sub);
    if (revision) searchParams.set('revision', revision);

    if (searchParams.size > 0) {
      return `${url}?${searchParams}`;
    }

    return url;
  };

  // Sets a cookie which will bypass the IP restriction
  fyllutRouter.get('/test/login', (req: Request, res: Response) => {
    logger.debug('Dev access requested');
    const formPath = req.query.formPath as string;
    const sub = req.query.sub as QueryParamSub;
    const revision = req.query.revision as string;
    if (formPath) {
      if (isFormPath(formPath)) {
        res.cookie(DEV_ACCESS_COOKIE, true, { maxAge: 1000 * 3600 * 24 });
        res.redirect(302, urlWithSearchParams(`${config.fyllutPath}/${formPath}`, sub, revision));
      } else {
        logger.warn(`Invalid formPath when requesting dev access: ${formPath}`);
        res.sendStatus(400);
      }
      return;
    }
    res.cookie(DEV_ACCESS_COOKIE, true, { maxAge: 1000 * 3600 * 24 });
    return res.render('dev-access.html');
  });

  expressApp.all(/^(?!.*\/(test\/login|api)).*$/, cookieParser(), (req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/fyllut/internal/')) {
      logger.debug('Allowing access to probes - urls containing /internal is blocked from external access');
      return next();
    } else if (isNavIp(req.ip || '') || req.cookies[DEV_ACCESS_COOKIE]) {
      logger.debug('Dev access is valid');
      return next();
    } else {
      logger.info(`Non-authorized client ips: ${req.ip} ${JSON.stringify(req.ips)}`);
      res.status(401).send('Ingen tilgang');
    }
  });
};
