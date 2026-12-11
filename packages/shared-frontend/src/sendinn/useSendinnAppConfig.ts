import { SendinnFrontendConfig } from '@navikt/skjemadigitalisering-shared-domain';
import { useAppConfig } from '../app/config/AppConfigProvider';

const useSendinnAppConfig = () => useAppConfig<SendinnFrontendConfig>();

export { useSendinnAppConfig };
