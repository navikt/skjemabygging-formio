import type { SendInnMainDocument, Submission } from '@navikt/skjemadigitalisering-shared-domain';
import type { MockDraft } from '../server/types';
import type { BuilderForm } from './types';

type DraftOptions = {
  innsendingsId: string;
  submission?: Submission;
  /** The language of the saved answers, for example `nb-NO` or `en`. */
  language?: string;
} & Partial<Pick<MockDraft, 'brukerId' | 'status' | 'endretDato' | 'skalSlettesDato' | 'vedleggsListe'>>;

const mainDocument = (form: BuilderForm, mimetype: SendInnMainDocument['mimetype'], pakrevd: boolean) => ({
  vedleggsnr: form.properties.skjemanummer,
  tittel: form.title,
  label: form.title,
  mimetype,
  pakrevd,
});

/**
 * A saved application (mellomlagring) for the form. The form number, title, path and theme come
 * from the form, so a draft always belongs to a form in the same spec folder.
 */
const draft = (
  form: BuilderForm,
  { innsendingsId, submission = { data: {} }, language = 'nb-NO', ...overrides }: DraftOptions,
): MockDraft => ({
  brukerId: '19876898104',
  skjemanr: form.properties.skjemanummer,
  skjemaPath: form.path,
  tittel: form.title,
  tema: form.properties.tema,
  spraak: 'nb',
  hoveddokument: { ...mainDocument(form, 'application/pdf', true), document: null },
  hoveddokumentVariant: { ...mainDocument(form, 'application/json', false), document: { language, data: submission } },
  innsendingsId,
  status: 'Opprettet',
  vedleggsListe: [],
  kanLasteOppAnnet: true,
  fristForEttersendelse: 14,
  endretDato: '2023-08-30T12:33:30.399543+02:00',
  skalSlettesDato: '2024-01-10',
  ...overrides,
});

export { draft };
