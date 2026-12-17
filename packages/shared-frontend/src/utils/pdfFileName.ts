import { dateUtils } from '@navikt/skjemadigitalisering-shared-domain';

const createPdfFileName = (formPath: string, date?: string) =>
  `${formPath}-${dateUtils.toLocaleDate(date).replace(/\./g, '')}.pdf`;

export { createPdfFileName };
