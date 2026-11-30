import { Component, Form, Submission, SubmissionMethod } from '../../models';
import { ConditionComponent, ConditionData, ConditionRow } from '../check-condition/types';
import { scriptEvaluationUtils } from '../script-evaluation/scriptEvaluationUtils';
import { submissionUtils } from '../submission/submissionUtils';

interface ActiveRowComponentsOptions {
  submission?: Submission;
  submissionMethod?: SubmissionMethod;
  getConditionInstance?: (component: Component) => ConditionComponent | undefined;
}

interface ActiveDataGridRow {
  submissionPath: string;
  components: Component[];
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const getChildRow = (component: Component, row: ConditionRow): ConditionRow => {
  if (!component.key || !(component.tree || component.input) || !isRecord(row)) {
    return row;
  }

  const childRow = row[component.key];
  return isRecord(childRow) ? childRow : {};
};

/**
 * Row conditionals are evaluated against the row itself, not only the root submission data, so
 * repeated rows show and hide fields independently. Nested data grids retain their child
 * templates here: their conditionals must instead be evaluated against each nested row.
 */
const getActiveRowComponents = <T extends Component>(
  components: T[],
  row: ConditionRow,
  data: ConditionData | undefined,
  form: Form,
  options: ActiveRowComponentsOptions = {},
): T[] => {
  const { submission, submissionMethod, getConditionInstance } = options;

  return components
    .filter((component) =>
      scriptEvaluationUtils.checkCondition(component, row, data, form, getConditionInstance?.(component), submission, {
        submissionMethod,
      }),
    )
    .map((component) => {
      if (component.type === 'datagrid' || !component.components?.length) {
        return component;
      }

      return {
        ...component,
        components: getActiveRowComponents(
          component.components as T[],
          getChildRow(component, row),
          data,
          form,
          options,
        ),
      };
    });
};

/**
 * One entry per stored row of the data grid at the given path, with the row's submission path and
 * the components that are visible in that row.
 */
const getActiveDataGridRows = (
  component: Component,
  submissionPath: string,
  form: Form,
  submission?: Submission,
  submissionMethod?: SubmissionMethod,
): ActiveDataGridRow[] => {
  const rows = submissionUtils.getSubmissionValue(submissionPath, submission);
  if (!Array.isArray(rows)) {
    return [];
  }

  return rows.map((row, index) => ({
    submissionPath: `${submissionPath}[${index}]`,
    components: getActiveRowComponents(component.components ?? [], isRecord(row) ? row : {}, submission?.data, form, {
      submission,
      submissionMethod,
    }),
  }));
};

const dataGridRowUtils = {
  getChildRow,
  getActiveRowComponents,
  getActiveDataGridRows,
};

export { dataGridRowUtils };
export type { ActiveDataGridRow };
