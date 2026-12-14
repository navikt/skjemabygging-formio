import {
  normalizeAttachmentCodeFilter,
  sendinnEntryUtils,
  sendinnLanguageUtils,
} from '@navikt/skjemadigitalisering-shared-domain';
import { useMemo } from 'react';
import { useLocation } from 'react-router';
import { NavUnitsProvider } from '../../components/nav-unit-select/NavUnitsProvider';
import { ApplicationProvider } from '../../context/application/ApplicationContext';
import { SendinnRuntimeServices } from '../../context/runtime-services/RuntimeServices';
import { RuntimeServicesProvider } from '../../context/runtime-services/RuntimeServicesContext';
import { SubmissionStateProvider } from '../../context/state/SubmissionStateContext';
import { LoadSendinnForm } from '../SendinnServices';
import { useSendinnAppConfig } from '../useSendinnAppConfig';
import { SendinnFormFlow } from './SendinnFormFlow';
import { SendinnFormProvider } from './SendinnFormProvider';

interface Props {
  formPath: string;
  loadForm: LoadSendinnForm;
  runtimeServices: SendinnRuntimeServices;
  onLoadError: (error: unknown) => void;
}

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
              <SendinnFormFlow />
            </SendinnFormProvider>
          </SubmissionStateProvider>
        </NavUnitsProvider>
      </RuntimeServicesProvider>
    </ApplicationProvider>
  );
};

export { SendinnFormEntry };
