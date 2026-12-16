import { createContext, ReactNode, useContext, useMemo } from 'react';

interface IntegrationEventData {
  type: string;
  tema: string;
  tittel: string;
  skjemaId: string;
  language?: string;
  submissionMethod?: string;
  [key: string]: string | number | boolean | undefined;
}

type IntegrationEvent =
  | { name: 'last ned'; data: IntegrationEventData }
  | { name: 'last opp'; data: IntegrationEventData }
  | {
      name: 'skjema fullført';
      data: {
        skjemaId: string;
        skjemanavn: string;
        tema: string;
        language?: string;
        submissionMethod?: string;
      };
    }
  | {
      name: 'sesjon utløpt';
      data: {
        skjemaId: string;
        skjemanavn: string;
        tema: string;
        submissionMethod?: string;
      };
    };

interface IntegrationContextValue {
  fyllutBaseUrl: string;
  isLoggedIn?: boolean;
  logEvent?: (event: IntegrationEvent) => Promise<void>;
  renderFeedback?: (id: string) => ReactNode;
}

interface Props {
  children: ReactNode;
  value: IntegrationContextValue;
}

const IntegrationContext = createContext<IntegrationContextValue | undefined>(undefined);
IntegrationContext.displayName = 'IntegrationContext';

const IntegrationProvider = ({ children, value }: Props) => {
  const stableValue = useMemo(
    () => ({
      fyllutBaseUrl: value.fyllutBaseUrl,
      isLoggedIn: value.isLoggedIn,
      logEvent: value.logEvent,
      renderFeedback: value.renderFeedback,
    }),
    [value.fyllutBaseUrl, value.isLoggedIn, value.logEvent, value.renderFeedback],
  );
  return <IntegrationContext.Provider value={stableValue}>{children}</IntegrationContext.Provider>;
};

const useIntegration = () => {
  const context = useContext(IntegrationContext);
  if (!context) {
    throw new Error('Integration context is required to render the form flow.');
  }
  return context;
};

export { IntegrationProvider, useIntegration };
export type { IntegrationContextValue, IntegrationEvent };
