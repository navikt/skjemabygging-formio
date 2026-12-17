import { defineSpecMocks } from '@mocks/builders';
import { userTypeSettingsForm, userTypeSettingsTranslations } from './forms/usertypesettings';

const settingsVariant = (hideUserTypes: boolean, navUnitRequired?: boolean) => {
  const form = userTypeSettingsForm();
  return {
    json: {
      ...form,
      properties: {
        ...form.properties,
        hideUserTypes,
        ...(navUnitRequired === undefined ? {} : { enhetMaVelgesVedPapirInnsending: navUnitRequired }),
      },
    },
  };
};

// One variant per combination, named like hide-true-unit-absent.
const settingsVariants = Object.fromEntries(
  [true, false].flatMap((hideUserTypes) =>
    [true, false, undefined].map((navUnitRequired) => [
      `hide-${hideUserTypes}-unit-${navUnitRequired ?? 'absent'}`,
      settingsVariant(hideUserTypes, navUnitRequired),
    ]),
  ),
);

export default defineSpecMocks({
  forms: [{ form: userTypeSettingsForm(), translations: userTypeSettingsTranslations() }],
  endpoints: { 'formsApi.form': settingsVariants },
});
