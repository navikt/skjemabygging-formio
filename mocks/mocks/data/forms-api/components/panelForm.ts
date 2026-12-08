import { panel, textField } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const panelTestForm = () => {
  const formNumber = 'panel';

  return form({
    title: 'Panel component test form',
    formNumber: formNumber,
    path: formNumber,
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

const panelTranslations = () => getMockTranslationsFromForm(panelTestForm());

export { panelTestForm, panelTranslations };
