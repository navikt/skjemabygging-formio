import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';
import { useEffect } from 'react';
import { useParams } from 'react-router';
import FormErrorSummary from '../../components/error-summary/FormErrorSummary';
import { useLanguage } from '../../context/language/LanguageContext';
import { useValidationActions } from '../../context/validation/ValidationContext';
import RenderInputForm from '../../form-components/RenderInputForm';
import { SUMMARY_KEY } from '../../form-flow/constants';
import { FormButtonRow, FormNextButton, FormPrevButton } from '../../form-flow/layout/FormButtonRow';
import { useFormPageController } from '../../form-flow/useFormPageController';
import { useSendinnStepNavigation } from './useSendinnStepNavigation';

const SendinnFormPage = () => {
  const { panelSlug } = useParams<{ panelSlug?: string }>();
  const { translate } = useLanguage();
  const { panels, currentPanel, currentIndex, components, isFirst, isLast, goToNext } =
    useFormPageController(panelSlug);
  const { schedulePageValidation, validatePages } = useValidationActions();
  const goToStep = useSendinnStepNavigation();

  useEffect(() => {
    if (panelSlug && panels.length > 0 && !panels.some((panel) => panel.key === panelSlug)) {
      goToStep(panels[0].key, { redirect: true });
    }
  }, [goToStep, panelSlug, panels]);

  useEffect(() => {
    if (currentPanel) schedulePageValidation(currentPanel.key);
  }, [components, currentPanel, schedulePageValidation]);

  const next = () => {
    if (!goToNext()) return;
    if (isLast) {
      // As in Fyllut, the summary marks every page that still has errors, also pages the user skipped.
      validatePages(panels.map((panel) => panel.key));
      goToStep(SUMMARY_KEY);
      return;
    }
    goToStep(panels[currentIndex + 1].key);
  };

  return (
    <>
      <RenderInputForm pageKey={currentPanel?.key} components={components} />
      <FormErrorSummary preferInputFocus pageKey={currentPanel?.key} />
      <FormButtonRow
        previousButton={
          !isFirst && (
            <FormPrevButton
              label={translate(TEXTS.grensesnitt.navigation.previous)}
              onClick={() => goToStep(panels[currentIndex - 1].key)}
            />
          )
        }
        nextButton={<FormNextButton label={translate(TEXTS.grensesnitt.navigation.next)} onClick={next} />}
      />
    </>
  );
};

export { SendinnFormPage };
