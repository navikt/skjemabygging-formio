/**
 * Ref callback that keeps browser address autofill out of an input.
 *
 * Aksel date and month inputs hardcode autocomplete="off", which Chrome ignores for address autofill.
 * Chrome then reads labels like "Fra hvilken dato skal denne adressen brukes?" as address lines and
 * fills the street into the date field. Chrome skips address filling for fields with an autocomplete
 * value it does not recognise, and axe accepts "none" as a valid way to turn autocomplete off.
 * Set as an attribute because Aksel overrides the autoComplete prop.
 */
const disableAddressAutofill = (input: HTMLInputElement | null) => {
  input?.setAttribute('autocomplete', 'none');
};

export { disableAddressAutofill };
