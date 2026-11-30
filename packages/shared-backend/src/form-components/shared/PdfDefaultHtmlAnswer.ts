import { PdfData, submissionUtils } from '@navikt/skjemadigitalisering-shared-domain';
import { PdfComponentProps } from '../types';

const DefaultHtmlAnswer = (props: PdfComponentProps): PdfData | null => {
  const { component, translate } = props;
  const { content } = component;

  if (!submissionUtils.showsTextOutsideForm(component)) {
    return null;
  }

  return {
    label: translate(content),
    visningsVariant: 'HTML',
  };
};

export default DefaultHtmlAnswer;
