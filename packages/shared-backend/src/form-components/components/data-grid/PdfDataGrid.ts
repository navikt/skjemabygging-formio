import {
  dataGridRowUtils,
  submissionUtils as formComponentUtils,
  PdfData,
} from '@navikt/skjemadigitalisering-shared-domain';
import renderPdfComponent from '../../RenderPdfComponent';
import { PdfComponentProps } from '../../types';

const PdfDataGrid = (props: PdfComponentProps): PdfData[] | null => {
  const { component, submissionPath, submission, form, submissionMethod, translate } = props;
  const { label, components } = component;
  const rows = dataGridRowUtils.getActiveDataGridRows(component, submissionPath, form, submission, submissionMethod);

  if (
    !components ||
    rows.every((row) => formComponentUtils.noChildValues(row.submissionPath, row.components, submission))
  ) {
    return null;
  }

  return rows.map((row, index: number) => ({
    label: `${translate(label)} ${index + 1}`,
    verdiliste: row.components
      .flatMap((rowComponent) =>
        renderPdfComponent({
          ...props,
          submissionPath: formComponentUtils.getComponentSubmissionPath(rowComponent, row.submissionPath),
          component: rowComponent,
        }),
      )
      .filter(Boolean) as PdfData[],
  }));
};

export default PdfDataGrid;
