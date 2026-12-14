import { sendinnSubmissionMethodUtils } from '@navikt/skjemadigitalisering-shared-domain';
import { useLocation } from 'react-router';
import { MethodUnavailablePage } from '../../app/error/MethodUnavailablePage';
import { FormDefinitionProvider } from '../../context/form-definition/FormDefinitionContext';
import FormValidationProvider from '../../form-components/page-validation/FormValidationProvider';
import { updateSearch } from '../../utils/searchParams';
import { SendinnFormRouter } from '../journey/SendinnFormRouter';
import { JourneyPlaceholder } from '../JourneyPlaceholder';
import { SendinnExternalRedirect } from '../submission-method/SendinnExternalRedirect';
import { SendinnMethodSelection } from '../submission-method/SendinnMethodSelection';
import { useSendinnAppConfig } from '../useSendinnAppConfig';
import { useSendinnForm } from './SendinnFormProvider';

const SendinnFormFlow = () => {
  const { search } = useLocation();
  const { config } = useSendinnAppConfig();
  const { form, submissionMethods } = useSendinnForm();
  const outcome = sendinnSubmissionMethodUtils.resolveMethodOutcome(
    new URLSearchParams(search).getAll('sub'),
    submissionMethods,
  );

  if (outcome.action === 'unavailable') {
    return <MethodUnavailablePage />;
  }
  const digitalUrl = sendinnSubmissionMethodUtils.buildFyllutEttersendingUrl(
    config.fyllutEttersendingUrl,
    form.path,
    updateSearch(search, { sub: 'digital' }),
  );
  if (outcome.action === 'redirect') {
    return <SendinnExternalRedirect url={digitalUrl} />;
  }
  if (outcome.action === 'choose') {
    return <SendinnMethodSelection form={form} methods={outcome.methods} digitalUrl={digitalUrl} />;
  }
  if (outcome.method === 'digitalnologin') {
    return <JourneyPlaceholder journey="form" />;
  }

  return (
    <FormDefinitionProvider form={form} submissionMethod="paper">
      <FormValidationProvider>
        <SendinnFormRouter />
      </FormValidationProvider>
    </FormDefinitionProvider>
  );
};

export { SendinnFormFlow };
