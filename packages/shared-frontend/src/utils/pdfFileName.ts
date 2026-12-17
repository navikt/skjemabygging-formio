import { dateUtils } from '@navikt/skjemadigitalisering-shared-domain';

const createPdfFileName = (formPath: string) => `${formPath}-${dateUtils.toLocaleDate().replace(/\./g, '')}.pdf`;

export { createPdfFileName };
