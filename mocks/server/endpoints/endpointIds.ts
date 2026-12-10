const endpointIds = [
  'formsApi.globalTranslations',
  'formsApi.publishedGlobalTranslations',
  'formsApi.forms',
  'formsApi.form',
  'formsApi.formTranslations',
  'formsApi.staticPdfs',
  'formsApi.staticPdf',
  'formsApi.recipient',
  'innsending.activeTasks',
  'innsending.createDraft',
  'innsending.updateDraft',
  'innsending.getDraft',
  'innsending.prefillData',
  'innsending.activities',
  'innsending.mergeFiles',
  'innsending.uploadFile',
  'innsending.downloadFile',
  'innsending.deleteAttachmentFiles',
  'innsending.deleteFile',
  'innsending.deleteDigitalApplication',
  'innsending.deleteNologinApplication',
  'innsending.submitDigital',
  'innsending.submitNologin',
  'registerData.activities',
  'norg2.navUnits',
  'kodeverk.currencies',
  'kodeverk.areaCodes',
  'auth.azureToken',
  'auth.tokenxWellKnown',
  'auth.tokenxToken',
  'auth.texasIntrospect',
  'auth.texasToken',
  'familiePdf.createPdf',
  'proxy.foersteside',
  'teamLogs.log',
  'umami.event',
] as const;

type EndpointId = (typeof endpointIds)[number];

const isEndpointId = (id: string): id is EndpointId => (endpointIds as readonly string[]).includes(id);

export { endpointIds, isEndpointId };
export type { EndpointId };
