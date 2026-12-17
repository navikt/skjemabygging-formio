import { defineSpecMocks } from '@mocks/builders';
import { submissionMethodForms } from './forms/submissionMethodForms';

export default defineSpecMocks({
  forms: submissionMethodForms(),
});
