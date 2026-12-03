import { FyllutRuntimeServices } from '@navikt/skjemadigitalisering-shared-frontend';
import { useMemo } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import createIntegrationHttp from '../../adapter-services/createIntegrationHttp';
import createRenderFormBootstrapService from '../../adapter-services/createRenderFormBootstrapService';
import createRuntimeServices from '../../adapter-services/createRuntimeServices';
import { useFyllutApp, useFyllutAppConfig } from '../../context/FyllutAppProvider';
import { InternalServerErrorPage } from '../errors/InternalServerErrorPage';
import { NotFoundPage } from '../errors/NotFoundPage';
import SubmissionMethodNotAllowed from '../SubmissionMethodNotAllowed';
import FormPageSkeleton from './FormPageSkeleton';
import RenderFormAdapter from './RenderFormAdapter';
import resolveSubmissionMethod from './resolveSubmissionMethod';
import useFormDocumentMetadata from './useFormDocumentMetadata';
import useInitializeRenderForm from './useInitializeRenderForm';

const RenderFormPage = () => {
  const { formPath, '*': routePath } = useParams();
  const { search } = useLocation();
  const navigate = useNavigate();
  const { http, baseUrl: backendBaseUrl, logger } = useFyllutAppConfig();
  const { submissionMethod: initialSubmissionMethod } = useFyllutApp();
  const submissionMethod = resolveSubmissionMethod(search, initialSubmissionMethod);
  const innsendingsId = new URLSearchParams(search).get('innsendingsId') ?? undefined;
  const forceMellomlagring = new URLSearchParams(search).get('forceMellomlagring') === 'true';
  const revision = new URLSearchParams(search).get('revision')
    ? parseInt(new URLSearchParams(search).get('revision')!)
    : undefined;
  const isActiveTasksRoute = routePath === 'paabegynt';
  const loadKey = `${formPath ?? ''}|${submissionMethod ?? ''}|${innsendingsId ?? ''}|${forceMellomlagring}|${isActiveTasksRoute}`;
  const services = useMemo<FyllutRuntimeServices>(
    () => createRuntimeServices({ http: createIntegrationHttp(http), backendBaseUrl, innsendingsId }),
    [backendBaseUrl, http, innsendingsId],
  );
  const bootstrapService = useMemo(
    () => createRenderFormBootstrapService({ http: createIntegrationHttp(http), backendBaseUrl }),
    [backendBaseUrl, http],
  );
  const { initializedForm, submissionMethodNotAllowedForm, isLoading, hasInitializationError } =
    useInitializeRenderForm({
      formPath,
      revision,
      routePath,
      search,
      submissionMethod,
      bootstrapService,
      applications: services.applications,
      navigate,
      loadKey,
      logger,
    });

  useFormDocumentMetadata(initializedForm?.form ?? submissionMethodNotAllowedForm);

  if (!formPath) {
    return <NotFoundPage />;
  }

  if (isLoading) {
    return <FormPageSkeleton />;
  }

  if (hasInitializationError) {
    return <InternalServerErrorPage />;
  }

  if (submissionMethodNotAllowedForm && submissionMethod) {
    return <SubmissionMethodNotAllowed submissionMethod={submissionMethod} />;
  }

  if (!initializedForm) {
    return <NotFoundPage />;
  }

  return (
    <RenderFormAdapter
      form={initializedForm.form}
      translations={initializedForm.translations}
      services={services}
      initialSubmission={initializedForm.initialSubmission}
      initialInnsendingsId={initializedForm.initialInnsendingsId}
      initialLanguage={initializedForm.initialLanguage}
      languages={initializedForm.form.languages}
    />
  );
};

export default RenderFormPage;
