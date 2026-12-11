import {
  Form,
  SendinnEnabledSubmissionMethod,
  SendinnSubmissionMethod,
  TEXTS,
} from '@navikt/skjemadigitalisering-shared-domain';
import { useLocation, useNavigate } from 'react-router';
import {
  SelectableSubmissionMethod,
  SubmissionMethodCards,
} from '../../form-flow/submission-method/SubmissionMethodCards';
import { updateSearch } from '../../utils/searchParams';
import { useSendinnFormTitle } from '../form/useSendinnFormTitle';
import { useSendinnAppConfig } from '../useSendinnAppConfig';

interface Props {
  form: Form;
  methods: readonly SendinnSubmissionMethod[];
  digitalUrl: string;
}

const SendinnMethodSelection = ({ form, methods, digitalUrl }: Props) => {
  const { baseUrl } = useSendinnAppConfig();
  const { search } = useLocation();
  const navigate = useNavigate();
  const formTitle = useSendinnFormTitle(form);

  const searchWithSub = (method: SendinnEnabledSubmissionMethod) => updateSearch(search, { sub: method });

  const startMethod = (method: SendinnEnabledSubmissionMethod) => {
    navigate({ pathname: `/${form.path}`, search: searchWithSub(method) });
  };

  const getHref = (method: SelectableSubmissionMethod) =>
    method === 'digital' ? digitalUrl : `${baseUrl}/${form.path}${searchWithSub(method)}`;

  return (
    <div data-journey="form">
      <SubmissionMethodCards
        form={form}
        formTitle={formTitle}
        methods={methods}
        getHref={getHref}
        noLoginHref={`${baseUrl}/${form.path}${search}`}
        descriptions={{
          digitalnologin: TEXTS.statiske.sendinn.submissionMethod.digitalNoLoginDescription,
          paper: TEXTS.statiske.sendinn.submissionMethod.paperDescription,
        }}
        onSelect={{
          digitalnologin: () => startMethod('digitalnologin'),
          paper: () => startMethod('paper'),
        }}
      />
    </div>
  );
};

export { SendinnMethodSelection };
