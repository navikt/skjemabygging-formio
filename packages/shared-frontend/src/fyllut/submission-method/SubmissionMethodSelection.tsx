import { Form, SubmissionMethod, submissionTypesUtils, TEXTS } from '@navikt/skjemadigitalisering-shared-domain';
import { useCallback, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import {
  SelectableSubmissionMethod,
  SubmissionMethodCards,
} from '../../form-flow/submission-method/SubmissionMethodCards';
import { updateSearch } from '../../utils/searchParams';
import { useIntegration } from '../context/integration/IntegrationContext';

interface Props {
  form: Form;
}

const isSelectableMethod = (method: SubmissionMethod | undefined): method is SelectableSubmissionMethod =>
  method === 'digital' || method === 'digitalnologin' || method === 'paper';

const SubmissionMethodSelection = ({ form }: Props) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { fyllutBaseUrl, isLoggedIn } = useIntegration();
  const submissionTypes = form.properties.submissionTypes;

  // Choosing digital must not force a new draft, so an existing draft sends the user to the active tasks page.
  const searchWithSub = useCallback(
    (submissionMethod: SubmissionMethod) => updateSearch(location.search, { sub: submissionMethod }),
    [location.search],
  );

  const startFlow = useCallback(
    (submissionMethod: SubmissionMethod) => {
      const search = searchWithSub(submissionMethod);

      if (submissionMethod === 'digital' && !isLoggedIn) {
        window.location.href = `${window.location.origin}${fyllutBaseUrl}/${form.path}${search}`;
        return;
      }

      if (submissionMethod === 'digitalnologin') {
        navigate({ pathname: `/${form.path}/legitimasjon`, search });
        return;
      }

      navigate({ pathname: `/${form.path}`, search });
    },
    [form.path, fyllutBaseUrl, isLoggedIn, navigate, searchWithSub],
  );

  useEffect(() => {
    if (submissionTypesUtils.isPaperSubmissionOnly(submissionTypes)) {
      startFlow('paper');
    } else if (submissionTypesUtils.isDigitalSubmissionOnly(submissionTypes)) {
      startFlow('digital');
    } else if (submissionTypesUtils.isDigitalNoLoginSubmissionOnly(submissionTypes)) {
      startFlow('digitalnologin');
    } else if (submissionTypesUtils.isPaperNoCoverPageSubmissionOnly(submissionTypes)) {
      startFlow('papernocoverpage');
    }
  }, [startFlow, submissionTypes]);

  const methods = (submissionTypes ?? []).map(submissionTypesUtils.asMethod).filter(isSelectableMethod);

  const getHref = (method: SelectableSubmissionMethod) =>
    method === 'digitalnologin'
      ? `${fyllutBaseUrl}/${form.path}/legitimasjon${searchWithSub(method)}`
      : `${fyllutBaseUrl}/${form.path}${searchWithSub(method)}`;

  return (
    <SubmissionMethodCards
      form={form}
      methods={methods}
      getHref={getHref}
      noLoginHref={`${fyllutBaseUrl}/${form.path}`}
      digitalLabel={
        isLoggedIn ? TEXTS.grensesnitt.introPage.sendDigitalLoggedIn : TEXTS.grensesnitt.introPage.sendDigital
      }
      onSelect={{
        digital: () => startFlow('digital'),
        digitalnologin: () => startFlow('digitalnologin'),
        paper: () => startFlow('paper'),
      }}
    />
  );
};

export default SubmissionMethodSelection;
