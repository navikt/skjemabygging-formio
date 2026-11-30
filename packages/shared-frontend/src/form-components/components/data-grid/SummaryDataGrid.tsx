import { FormSummary } from '@navikt/ds-react';
import { dataGridRowUtils, submissionUtils as formComponentUtils } from '@navikt/skjemadigitalisering-shared-domain';
import { DataGridDefinition } from '../../component-types';
import RenderComponent from '../../RenderComponent';
import FormSummaryAnswersNested from '../../shared/FormSummaryAnswersNested';
import DefaultLabel from '../../shared/SummaryDefaultLabel';
import { FormComponentProps } from '../../types';

const SummaryDataGrid = (props: FormComponentProps<DataGridDefinition>) => {
  const { submission, submissionPath, component, form, rendererConfig } = props;
  const { components, navId } = component;
  const rows = dataGridRowUtils.getActiveDataGridRows(
    component,
    submissionPath,
    form,
    submission,
    rendererConfig.submissionMethod,
  );

  if (
    !components ||
    rows.every((row) => formComponentUtils.noChildValues(row.submissionPath, row.components, submission))
  ) {
    return null;
  }

  return (
    <FormSummary.Answer>
      <DefaultLabel {...props} />
      <FormSummary.Value>
        {rows.map((row, index: number) => (
          <FormSummaryAnswersNested key={index}>
            {row.components.map((rowComponent) => (
              <RenderComponent
                {...props}
                key={`${rowComponent.key}-${navId}-${index}`}
                component={rowComponent}
                submissionPath={formComponentUtils.getComponentSubmissionPath(rowComponent, row.submissionPath)}
              />
            ))}
          </FormSummaryAnswersNested>
        ))}
      </FormSummary.Value>
    </FormSummary.Answer>
  );
};

export default SummaryDataGrid;
