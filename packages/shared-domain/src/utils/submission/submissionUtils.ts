import { Component, Submission, SubmissionData } from '../../models';
import { validatorUtils } from '../form/validatorUtils';

/**
 * Recursively searches for a value in a submission object based on the provided submissionPath.
 *
 * @param submission
 * @param submissionPath
 */
const getSubmissionValue = (submissionPath: string, submission?: Submission): any => {
  const findValue = (keys: string[], submissionData: SubmissionData) => {
    const key = keys.shift();

    if (key) {
      // Stored drafts and external requests may contain null; treat it as no answer instead of descending into it.
      if (submissionData[key] !== undefined && submissionData[key] !== null) {
        if (keys.length > 0) {
          return findValue(keys, submissionData[key] as SubmissionData);
        }

        if (
          submissionData[key] === '' ||
          (typeof submissionData[key] === 'object' && Object.keys(submissionData[key]).length === 0)
        ) {
          return undefined;
        }

        return submissionData[key] as SubmissionData;
      } else {
        const arrayKey = keyToArray(key);
        const arrayValue = arrayKey ? submissionData[arrayKey.key] : undefined;
        if (arrayKey && Array.isArray(arrayValue) && arrayValue[arrayKey.index]) {
          return findValue(keys, arrayValue[arrayKey.index] as SubmissionData);
        }
      }
    } else {
      return submissionData;
    }
  };

  if (!submissionPath || !submission?.data) {
    return;
  }

  return findValue(submissionPath.split('.'), submission.data);
};

const VERTICAL_TAB = '\v';
/**
 * Get submission value for PDF generation, replacing tabs with two spaces
 * @param submissionPath
 * @param submission
 */
const getPdfSubmissionValue = (submissionPath: string, submission?: Submission): any => {
  const value = getSubmissionValue(submissionPath, submission);
  if (typeof value === 'string') {
    return value.replaceAll('\t', '  ').replaceAll(VERTICAL_TAB, '\n');
  }
  return value;
};

/**
 * Check for key with array syntax, e.g., "fieldName[0]"
 *
 * @param key
 */
const keyToArray = (key: string): { key: string; index: number } | undefined => {
  const matches = key?.match(/^(.+)\[(\d+)]/);
  if (matches && matches[1] && matches[2]) {
    return {
      key: matches[1],
      index: Number(matches[2]),
    };
  }
};

/**
 * Check if components have any values in submission
 *
 * @param parentSubmissionPath
 * @param components
 * @param submission
 */
// Text blocks with textDisplay 'formPdf' or 'pdf' are shown in the summary and the PDF.
const showsTextOutsideForm = (component: Component) => {
  const { textDisplay, content } = component;
  return !!content && textDisplay !== undefined && textDisplay !== 'form';
};

const noChildValues = (parentSubmissionPath: string, components?: Component[], submission?: Submission) => {
  if (!submission || !components || !Array.isArray(components) || components.length === 0) {
    return true;
  }

  return components.every((component) => {
    if (showsTextOutsideForm(component)) {
      return false;
    }
    const submissionPath = submissionUtils.getComponentSubmissionPath(component, parentSubmissionPath);
    // Layout components share the parent's submission path, so only their children can hold values.
    if (!component.input && !component.tree) {
      return noChildValues(submissionPath, component.components, submission);
    }
    return getSubmissionValue(submissionPath, submission) === undefined;
  });
};

const noChildValuesForDataGrid = (parentSubmissionPath: string, components: Component[], submission?: Submission) => {
  const dataGridValues = submissionUtils.getSubmissionValue(parentSubmissionPath, submission);
  if (!submission || !components || !dataGridValues || !Array.isArray(dataGridValues) || dataGridValues.length === 0) {
    return true;
  }

  return dataGridValues.every((_, index: number) =>
    noChildValues(`${parentSubmissionPath}[${index}]`, components, submission),
  );
};

const getComponentSubmissionPath = (component: Component, parentSubmissionPath: string) => {
  const { key, input, tree } = component;
  return tree || input ? (parentSubmissionPath ? `${parentSubmissionPath}.${key}` : key) : (parentSubmissionPath ?? '');
};

/**
 * Flattens the component tree while keeping track of each component's submission path,
 * resolving nesting (e.g. containers) the same way {@link getComponentSubmissionPath} does.
 *
 * @param components
 * @param parentSubmissionPath
 */
const flattenComponentsWithPath = (
  components: Component[] = [],
  parentSubmissionPath = '',
): { component: Component; submissionPath: string }[] =>
  components.reduce<{ component: Component; submissionPath: string }[]>((flattened, component) => {
    const submissionPath = getComponentSubmissionPath(component, parentSubmissionPath);
    return [
      ...flattened,
      { component, submissionPath },
      ...flattenComponentsWithPath(component.components, submissionPath),
    ];
  }, []);

/**
 * Returns innsendingsId from the URL when it occurs exactly once and is a UUID, otherwise undefined.
 */
const getValidSubmissionId = (searchParams: URLSearchParams): string | undefined => {
  const values = searchParams.getAll('innsendingsId');
  if (values.length !== 1 || !validatorUtils.isValidUuid(values[0])) {
    return undefined;
  }
  return values[0];
};

const submissionUtils = {
  getSubmissionValue,
  getPdfSubmissionValue,
  noChildValues,
  noChildValuesForDataGrid,
  showsTextOutsideForm,
  getComponentSubmissionPath,
  flattenComponentsWithPath,
  getValidSubmissionId,
};

export { submissionUtils };
