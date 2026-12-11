import { ArrowUndoIcon } from '@navikt/aksel-icons';
import { Button, HStack, LinkCard, VStack } from '@navikt/ds-react';
import { Form, SubmissionMethod, TEXTS } from '@navikt/skjemadigitalisering-shared-domain';
import { MouseEvent, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../context/language/LanguageContext';
import { focusPageTitleAfterNavigation } from '../focusPageTitleAfterNavigation';
import FormHeader from '../layout/FormHeader';

type SelectableSubmissionMethod = Exclude<SubmissionMethod, 'papernocoverpage'>;

enum SelectionState {
  DEFAULT = 'default',
  NO_LOGIN = 'no_login',
}

interface Props {
  form: Form;
  formTitle?: string;
  methods: readonly SelectableSubmissionMethod[];
  getHref: (method: SelectableSubmissionMethod) => string;
  noLoginHref: string;
  onSelect?: Partial<Record<SelectableSubmissionMethod, () => void>>;
  digitalLabel?: string;
  descriptions?: Partial<Record<SelectableSubmissionMethod, string>>;
}

const preventDefault = (event: MouseEvent<HTMLAnchorElement>) => {
  event.preventDefault();
  event.stopPropagation();
};

const SubmissionMethodCards = ({
  form,
  formTitle,
  methods,
  getHref,
  noLoginHref,
  onSelect,
  digitalLabel = TEXTS.grensesnitt.introPage.sendDigital,
  descriptions,
}: Props) => {
  const { translate } = useLanguage();
  const [state, setState] = useState<SelectionState>(SelectionState.DEFAULT);
  const previousStateRef = useRef(state);

  useEffect(() => {
    if (previousStateRef.current === state) {
      return;
    }
    previousStateRef.current = state;
    return focusPageTitleAfterNavigation();
  }, [state]);

  const hasDigital = methods.includes('digital');
  const hasDigitalNoLogin = methods.includes('digitalnologin');
  const hasPaper = methods.includes('paper');
  const showNoLoginGroup = state === SelectionState.DEFAULT && hasDigital && hasDigitalNoLogin && hasPaper;
  const showDigital = state === SelectionState.DEFAULT && hasDigital;
  const showDigitalNoLogin = hasDigitalNoLogin && (state === SelectionState.NO_LOGIN || !showNoLoginGroup);
  const showPaper = hasPaper && (state === SelectionState.NO_LOGIN || !showNoLoginGroup);

  const clickHandler = (method: SelectableSubmissionMethod) => {
    const handler = onSelect?.[method];
    if (!handler) {
      return undefined;
    }
    return (event: MouseEvent<HTMLAnchorElement>) => {
      preventDefault(event);
      handler();
    };
  };

  return (
    <>
      <FormHeader
        form={form}
        formTitle={formTitle}
        pageTitle={state === SelectionState.NO_LOGIN ? TEXTS.grensesnitt.introPage.noLogin : undefined}
      />
      <VStack gap="space-16">
        {showDigital && (
          <LinkCard data-color="accent">
            <LinkCard.Title>
              <LinkCard.Anchor href={getHref('digital')} onClick={clickHandler('digital')}>
                {translate(digitalLabel)}
              </LinkCard.Anchor>
            </LinkCard.Title>
            <LinkCard.Description>
              {translate(descriptions?.digital ?? TEXTS.grensesnitt.introPage.sendDigitalDescription)}
            </LinkCard.Description>
          </LinkCard>
        )}
        {showNoLoginGroup && (
          <LinkCard data-color="accent">
            <LinkCard.Title>
              <LinkCard.Anchor
                href={noLoginHref}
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
              <LinkCard.Anchor href={getHref('digitalnologin')} onClick={clickHandler('digitalnologin')}>
                {translate(TEXTS.grensesnitt.introPage.sendDigitalNoLogin)}
              </LinkCard.Anchor>
            </LinkCard.Title>
            <LinkCard.Description>
              {translate(descriptions?.digitalnologin ?? TEXTS.grensesnitt.introPage.sendDigitalNoLoginDescription)}
            </LinkCard.Description>
          </LinkCard>
        )}
        {showPaper && (
          <LinkCard data-color="accent">
            <LinkCard.Title>
              <LinkCard.Anchor href={getHref('paper')} onClick={clickHandler('paper')}>
                {translate(TEXTS.grensesnitt.introPage.sendOnPaper)}
              </LinkCard.Anchor>
            </LinkCard.Title>
            <LinkCard.Description>
              {translate(descriptions?.paper ?? TEXTS.grensesnitt.introPage.sendOnPaperDescription)}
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
    </>
  );
};

export { SubmissionMethodCards };
export type { SelectableSubmissionMethod };
