import { config as appConfig } from '../../config/config';
import nologinTokenHandler from '../../middleware/nologinTokenHandler';
import azureTokenHandler from '../../security/azureTokenHandler';
import tokenxHandler from '../../security/tokenxHandler';

const {
  innsendingApiConfig,
  kodeverk,
  skjemabyggingProxyClientId,
  skjemabyggingProxyDevToken,
  tilleggsstonaderConfig,
  familiePdfGeneratorScope,
  familiePdfDevToken,
  mergePdfScope,
  naisClusterName,
} = appConfig;

const initApiConfig = () => {
  return {
    azureM2MSkjemabyggingProxy: azureTokenHandler(skjemabyggingProxyClientId!, 'AzureAccessToken', {
      token: skjemabyggingProxyDevToken,
    }),
    azureM2MInnsendingApi: azureTokenHandler(`${naisClusterName}.team-soknad.innsending-api`, 'AzureAccessToken', {
      token: innsendingApiConfig.devM2MToken,
    }),
    kodeverkToken: azureTokenHandler(kodeverk.scope!, 'AzureAccessToken', { skip: true }),
    tokenxInnsendingApi: tokenxHandler(innsendingApiConfig.audience, {
      token: innsendingApiConfig.devOBOToken,
    }),
    tokenxTilleggsstonader: tokenxHandler(tilleggsstonaderConfig.tokenxClientId),
    azurePdfGeneratorToken: azureTokenHandler(familiePdfGeneratorScope, 'PdfAccessToken', {
      token: familiePdfDevToken,
    }),
    azureMergePdfToken: azureTokenHandler(mergePdfScope, 'MergePdfToken', {
      // PDF merging is served by innsending-api, so the local innsending-api token applies
      token: innsendingApiConfig.devM2MToken,
    }),
    nologinTokenHandler,
  };
};

export { initApiConfig };
