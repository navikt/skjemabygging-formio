import { createNologinTokenHandler } from '@navikt/skjemadigitalisering-shared-backend';
import { nologinTokenService } from '../services';

const nologinTokenHandler = createNologinTokenHandler({ nologinTokenService });

export default nologinTokenHandler;
