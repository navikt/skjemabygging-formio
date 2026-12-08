/** The main document of an application (hoveddokument), or its JSON variant (hoveddokumentVariant). */
interface SendInnMainDocument {
  vedleggsnr: string;
  label: string;
  tittel: string;
  mimetype: 'application/json' | 'application/pdf';
  pakrevd: boolean;
  /** Base64 encoded, or null when the document is not created yet. */
  document: string | null;
}

/** An attachment in vedleggsListe. */
interface SendInnAttachment {
  vedleggsnr: string;
  tittel: string;
  label: string;
  beskrivelse: string;
  pakrevd: boolean;
  propertyNavn: string;
  formioId: string;
  vedleggskjema?: string;
}

/** An application (søknad) as fyllut-backend sends it to and reads it from innsending-api. */
interface SendInnApplication {
  brukerId: string;
  skjemanr: string;
  skjemaPath: string;
  tittel: string;
  tema: string;
  spraak: string;
  hoveddokument: SendInnMainDocument;
  hoveddokumentVariant: SendInnMainDocument;
  fristForEttersendelse?: number;
  vedleggsListe?: SendInnAttachment[];
  kanLasteOppAnnet?: boolean;
  innsendingsId?: string;
  mellomlagringDager?: number;
}

export type { SendInnApplication, SendInnAttachment, SendInnMainDocument };
