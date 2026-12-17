import { sendinnEntryUtils } from '@navikt/skjemadigitalisering-shared-domain';
import { Navigate, Route, Routes, useLocation } from 'react-router';
import { UnavailablePage } from '../app/error/UnavailablePage';
import { SendinnFormEntry } from './form/SendinnFormEntry';
import { JourneyPlaceholder } from './JourneyPlaceholder';
import { SendinnServices } from './SendinnServices';

interface Props {
  services: SendinnServices;
  onLoadError: (error: unknown) => void;
}

const SendinnRoutes = ({ services, onLoadError }: Props) => {
  const { pathname, search } = useLocation();
  const searchParams = new URLSearchParams(search);
  const entry = sendinnEntryUtils.resolveEntry(pathname, searchParams);

  // sendinn-backend redirects legacy entries before the app loads, so the app only sees them in Vite development.
  if (entry.journey === 'unavailable' || entry.journey === 'legacyRedirect') {
    const notFoundPath = sendinnEntryUtils.createNotFoundPath(searchParams);
    return `${pathname}${search}` === notFoundPath ? <UnavailablePage /> : <Navigate to={notFoundPath} replace />;
  }

  if (entry.journey === 'form') {
    return (
      <Routes>
        <Route
          path="/:formPath/*"
          element={
            <SendinnFormEntry
              formPath={entry.formPath}
              loadForm={services.loadForm}
              runtimeServices={services.runtime}
              onLoadError={onLoadError}
            />
          }
        />
      </Routes>
    );
  }

  return <JourneyPlaceholder journey={entry.journey} />;
};

export { SendinnRoutes };
