import { defineSpecMocks } from '@mocks/builders';
import { routingForm } from './forms/routing';

export default defineSpecMocks({
  forms: [{ form: routingForm() }],
});
