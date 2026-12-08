import { CoverPageType } from './coverPage';

/** A known user on the cover page (bruker). */
interface CoverPageRequestUser {
  brukerId: string;
  brukerType: string;
}

interface CoverPageRecipientAddress {
  adresselinje1: string;
  adresselinje2?: string;
  adresselinje3?: string;
  postnummer: string;
  poststed: string;
}

/** The request body for a cover page (førsteside) sent to skjemabygging-proxy. */
interface CoverPageRequestBody {
  foerstesidetype: CoverPageType;
  navSkjemaId: string;
  spraakkode: string;
  overskriftstittel: string;
  arkivtittel: string;
  tema: string;
  vedleggsliste: string[];
  dokumentlisteFoersteside: string[];
  netsPostboks?: string;
  adresse?: CoverPageRecipientAddress;
  bruker?: CoverPageRequestUser;
  ukjentBrukerPersoninfo?: string;
  enhetsnummer?: string;
}

export type { CoverPageRecipientAddress, CoverPageRequestBody, CoverPageRequestUser };
