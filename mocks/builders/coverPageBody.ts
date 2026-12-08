import type { CoverPageRequestBody } from '@navikt/skjemadigitalisering-shared-domain';
import type { BuilderForm } from './types';

/**
 * The cover page (førsteside) request body the backend sends for the form. Only the form number and
 * theme come from the form. Write the values the app computes, such as titles and attachment lists,
 * in the spec folder, so the test checks them.
 */
const coverPageBody = (
  form: BuilderForm,
  body: Omit<CoverPageRequestBody, 'navSkjemaId' | 'tema'>,
): CoverPageRequestBody => ({
  navSkjemaId: form.properties.skjemanummer,
  tema: form.properties.tema,
  ...body,
});

export { coverPageBody };
