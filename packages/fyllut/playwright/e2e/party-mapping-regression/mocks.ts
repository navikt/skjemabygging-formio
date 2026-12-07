import { defineSpecMocks } from '@mocks/builders';
import {
  organizationSenderPartyForm,
  organizationSenderPartyTranslations,
} from './forms/partymappingregressionorganizationsender';
import { personSenderPartyForm, personSenderPartyTranslations } from './forms/partymappingregressionpersonsender';
import {
  prefillUnavailablePartyForm,
  prefillUnavailablePartyTranslations,
} from './forms/partymappingregressionprefillunavailable';

export default defineSpecMocks({
  forms: [
    { form: personSenderPartyForm(), translations: personSenderPartyTranslations() },
    { form: organizationSenderPartyForm(), translations: organizationSenderPartyTranslations() },
    { form: prefillUnavailablePartyForm(), translations: prefillUnavailablePartyTranslations() },
  ],
});
