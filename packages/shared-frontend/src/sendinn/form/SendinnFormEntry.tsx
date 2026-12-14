import {
  normalizeAttachmentCodeFilter,
  sendinnEntryUtils,
  sendinnLanguageUtils,
  sendinnSubmissionMethodUtils,
} from '@navikt/skjemadigitalisering-shared-domain';
import { useMemo } from 'react';
import { useLocation } from 'react-router';
import { MethodUnavailablePage } from '../../app/error/MethodUnavailablePage';
import { NavUnitsProvider } from '../../components/nav-unit-select/NavUnitsProvider';
import { ApplicationProvider } from '../../context/application/ApplicationContext';
import { FormDefinitionProvider } from '../../context/form-definition/FormDefinitionContext';
import { SendinnRuntimeServices } from '../../context/runtime-services/RuntimeServices';
import { RuntimeServicesProvider } from '../../context/runtime-services/RuntimeServicesContext';
import { SubmissionStateProvider } from '../../context/state/SubmissionStateContext';
import FormValidationProvider from '../../form-components/page-validation/FormValidationProvider';
import { updateSearch } from '../../utils/searchParams';
import { SendinnFormRouter } from '../journey/SendinnFormRouter';
import { JourneyPlaceholder } from '../JourneyPlaceholder';
import { LoadSendinnForm } from '../SendinnServices';
import { SendinnExternalRedirect } from '../submission-method/SendinnExternalRedirect';
import { SendinnMethodSelection } from '../submission-method/SendinnMethodSelection';
import { useSendinnAppConfig } from '../useSendinnAppConfig';
import { SendinnFormProvider, useSendinnForm } from './SendinnFormProvider';

interface Props {
  formPath: string;
  loadForm: LoadSendinnForm;
  runtimeServices: SendinnRuntimeServices;
  onLoadError: (error: unknown) => void;
}

const LoadedForm = () => {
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

const SendinnFormEntry = ({ formPath, loadForm, runtimeServices, onLoadError }: Props) => {
  const { pathname, search } = useLocation();
  const { config, logger } = useSendinnAppConfig();
  const params = new URLSearchParams(search);
  const language = sendinnLanguageUtils.getSelectedLanguage(params);
  const revision = params.get('revision') ? parseInt(params.get('revision')!) : undefined;
  const filterKey = JSON.stringify(normalizeAttachmentCodeFilter(params.getAll('filter')));
  const request = useMemo(() => {
    return {
      formPath,
      revision,
      language,
      attachmentFilter: JSON.parse(filterKey) as string[],
    };
  }, [formPath, revision, language, filterKey]);
  const loginUrl = sendinnEntryUtils.createLoginUrl(`${sendinnEntryUtils.basePath}${pathname}${search}`);

  return (
    <ApplicationProvider logger={logger} environment={config.isProdGcp ? 'production' : 'development'}>
      <RuntimeServicesProvider services={runtimeServices}>
        <NavUnitsProvider>
          <SubmissionStateProvider key={`${formPath}:${revision}:${filterKey}`}>
            <SendinnFormProvider
              key={JSON.stringify(request)}
              request={request}
              loadForm={loadForm}
              onLoadError={onLoadError}
              loginUrl={loginUrl}
            >
              <LoadedForm />
            </SendinnFormProvider>
          </SubmissionStateProvider>
        </NavUnitsProvider>
      </RuntimeServicesProvider>
    </ApplicationProvider>
  );
};

export { SendinnFormEntry };
