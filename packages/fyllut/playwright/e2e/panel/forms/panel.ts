import { form, getMockTranslationsFromForm, panel, textField } from '@mocks/builders/form';

const panelForm = () => {
  const formNumber = 'panel';

  return form({
    title: 'Panel component test form',
    formNumber,
    path: 'panel',
    components: [
      panel({
        title: 'Oversiktsside',
        components: [textField({ label: 'Tekstfelt' })],
      }),
      panel({
        title: 'Vedlegg',
        isAttachmentPanel: true,
        components: [textField({ label: 'Vedleggsfelt' })],
      }),
    ],
  });
};

const panelTranslations = () => getMockTranslationsFromForm(panelForm());

export { panelForm, panelTranslations };
