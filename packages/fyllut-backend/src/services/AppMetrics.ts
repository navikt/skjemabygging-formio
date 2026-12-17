import { Counter, Histogram, Registry, collectDefaultMetrics } from 'prom-client';
import { logger } from '../logger';

class AppMetrics {
  private readonly _register: Registry;
  private readonly _paperSubmissionsCounter: Counter;
  private readonly _idportenVerifyTokenDuration: Histogram;

  constructor() {
    logger.info('Initializing metrics client');

    this._register = new Registry();

    this._paperSubmissionsCounter = new Counter({
      name: 'fyllut_paper_submissions_total',
      help: 'Number of generated pdfs for paper submission',
      labelNames: ['source'],
      registers: [this._register],
    });
    // initialize all label values to 0
    this._paperSubmissionsCounter.inc({ source: 'fyllUt' }, 0);
    this._paperSubmissionsCounter.inc({ source: 'statiskpdf' }, 0);
    this._paperSubmissionsCounter.inc({ source: 'ettersending' }, 0);
    this._paperSubmissionsCounter.inc({ source: 'lospost' }, 0);
    this._paperSubmissionsCounter.inc({ source: 'ingen' }, 0);
    this._paperSubmissionsCounter.inc({ source: '-' }, 0);

    this._idportenVerifyTokenDuration = new Histogram({
      name: 'fyllut_idporten_verify_token_seconds',
      help: 'Idporten auth duration',
      labelNames: [],
      buckets: [0.025, 0.05, 0.1, 0.2, 0.4, 0.8, 1.6, 3.2, 6.4, 12.8],
      registers: [this._register],
    });

    collectDefaultMetrics({ register: this._register });
  }

  public get register() {
    return this._register;
  }

  public get paperSubmissionsCounter() {
    return this._paperSubmissionsCounter;
  }

  public get idportenVerifyTokenDuration() {
    return this._idportenVerifyTokenDuration;
  }
}

export default AppMetrics;
