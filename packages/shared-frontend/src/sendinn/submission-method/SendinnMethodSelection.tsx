import { ArrowUndoIcon } from '@navikt/aksel-icons';
import { Button, HStack, LinkCard, VStack } from '@navikt/ds-react';
import {
  Form,
  SendinnEnabledSubmissionMethod,
  SendinnFrontendConfig,
  SendinnSubmissionMethod,
  sendinnSubmissionMethodUtils,
  TEXTS,
} from '@navikt/skjemadigitalisering-shared-domain';
import { MouseEvent, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useAppConfig } from '../../app/config/AppConfigProvider';
import { useLanguage } from '../../context/language/LanguageContext';
import { focusPageTitleAfterNavigation } from '../../form-flow/focusPageTitleAfterNavigation';
import FormHeader from '../../form-flow/layout/FormHeader';
import { updateSearch } from '../../utils/searchParams';

enum SelectionState {
  DEFAULT = 'default',
  NO_LOGIN = 'no_login',
}

interface Props {
  form: Form;
  methods: readonly SendinnSubmissionMethod[];
  fyllutEttersendingUrl: string;
}

const preventDefault = (event: MouseEvent<HTMLAnchorElement>) => {
  event.preventDefault();
  event.stopPropagation();
};

const SendinnMethodSelection = ({ form, methods, fyllutEttersendingUrl }: Props) => {
  const { baseUrl } = useAppConfig<SendinnFrontendConfig>();
  const { search } = useLocation();
  const navigate = useNavigate();
  const { translate } = useLanguage();
  const [state, setState] = useState<SelectionState>(SelectionState.DEFAULT);
  const previousStateRef = useRef(state);
  const formTitle = translate(TEXTS.statiske.sendinn.journey.formTitle, { title: translate(form.title) });

  useEffect(() => {
    document.title = formTitle;
  }, [formTitle]);

  useEffect(() => {
    if (previousStateRef.current === state) {
      return;
    }
    previousStateRef.current = state;
    return focusPageTitleAfterNavigation();
  }, [state]);

  const searchWithSub = (method: SendinnEnabledSubmissionMethod) => updateSearch(search, { sub: method });

  const startMethod = (method: SendinnEnabledSubmissionMethod) => {
    navigate({ pathname: `/${form.path}`, search: searchWithSub(method) });
  };

  const hasDigital = methods.includes('digital');
  const hasDigitalNoLogin = methods.includes('digitalnologin');
  const hasPaper = methods.includes('paper');
  const showNoLoginGroup = state === SelectionState.DEFAULT && hasDigital && hasDigitalNoLogin && hasPaper;
  const showDigital = state === SelectionState.DEFAULT && hasDigital;
  const showDigitalNoLogin = hasDigitalNoLogin && (state === SelectionState.NO_LOGIN || !showNoLoginGroup);
  const showPaper = hasPaper && (state === SelectionState.NO_LOGIN || !showNoLoginGroup);
  const digitalUrl = sendinnSubmissionMethodUtils.buildFyllutEttersendingUrl(fyllutEttersendingUrl, form.path, search);

  return (
    <div data-journey="form">
      <FormHeader
        form={form}
        formTitle={formTitle}
        pageTitle={state === SelectionState.NO_LOGIN ? TEXTS.grensesnitt.introPage.noLogin : undefined}
      />
      <VStack gap="space-16">
        {showDigital && (
          <LinkCard data-color="accent">
            <LinkCard.Title>
              <LinkCard.Anchor href={digitalUrl}>{translate(TEXTS.grensesnitt.introPage.sendDigital)}</LinkCard.Anchor>
            </LinkCard.Title>
            <LinkCard.Description>{translate(TEXTS.grensesnitt.introPage.sendDigitalDescription)}</LinkCard.Description>
          </LinkCard>
        )}
        {showNoLoginGroup && (
          <LinkCard data-color="accent">
            <LinkCard.Title>
              <LinkCard.Anchor
                href={`${baseUrl}/${form.path}${search}`}
                onClick={(event) => {
                  preventDefault(event);
                  setState(SelectionState.NO_LOGIN);
                }}
              >
                {translate(TEXTS.grensesnitt.introPage.noLogin)}
              </LinkCard.Anchor>
            </LinkCard.Title>
            <LinkCard.Description>{translate(TEXTS.grensesnitt.introPage.noLoginDescription)}</LinkCard.Description>
          </LinkCard>
        )}
        {showDigitalNoLogin && (
          <LinkCard data-color="accent">
            <LinkCard.Title>
              <LinkCard.Anchor
                href={`${baseUrl}/${form.path}${searchWithSub('digitalnologin')}`}
                onClick={(event) => {
                  preventDefault(event);
                  startMethod('digitalnologin');
                }}
              >
                {translate(TEXTS.grensesnitt.introPage.sendDigitalNoLogin)}
              </LinkCard.Anchor>
            </LinkCard.Title>
            <LinkCard.Description>
              {translate(TEXTS.statiske.sendinn.submissionMethod.digitalNoLoginDescription)}
            </LinkCard.Description>
          </LinkCard>
        )}
        {showPaper && (
          <LinkCard data-color="accent">
            <LinkCard.Title>
              <LinkCard.Anchor
                href={`${baseUrl}/${form.path}${searchWithSub('paper')}`}
                onClick={(event) => {
                  preventDefault(event);
                  startMethod('paper');
                }}
              >
                {translate(TEXTS.grensesnitt.introPage.sendOnPaper)}
              </LinkCard.Anchor>
            </LinkCard.Title>
            <LinkCard.Description>
              {translate(TEXTS.statiske.sendinn.submissionMethod.paperDescription)}
            </LinkCard.Description>
          </LinkCard>
        )}
        {state === SelectionState.NO_LOGIN && (
          <HStack>
            <Button
              variant="tertiary"
              icon={<ArrowUndoIcon aria-hidden />}
              onClick={() => setState(SelectionState.DEFAULT)}
            >
              {translate(TEXTS.grensesnitt.introPage.changeSubmissionMethod)}
            </Button>
          </HStack>
        )}
      </VStack>
    </div>
  );
};

export { SendinnMethodSelection };
