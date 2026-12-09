import { dateUtils } from '@navikt/skjemadigitalisering-shared-domain';

const createApplicationPdfFileName = (formPath: string, date?: string) =>
  `${formPath}-${dateUtils.toLocaleDate(date).replace(/\./g, '')}.pdf`;

export { createApplicationPdfFileName };
