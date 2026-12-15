import { stringUtils } from '@navikt/skjemadigitalisering-shared-domain';

interface Props {
  formPath?: string;
  routePath?: string;
  newRenderForms: string[];
}

const shouldUseNewRenderer = ({ formPath, routePath, newRenderForms }: Props) =>
  !!formPath &&
  (newRenderForms.includes('*') || newRenderForms.includes(formPath)) &&
  stringUtils.trimTrailingSlashes(routePath ?? '') !== 'pdf';

export { shouldUseNewRenderer };
