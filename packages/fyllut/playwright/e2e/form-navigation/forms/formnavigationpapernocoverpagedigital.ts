import { createPaperNoCoverPageVariant } from './shared';

const formNavigationPaperNoCoverPageDigitalForm = () =>
  createPaperNoCoverPageVariant(
    'formnavigationpapernocoverpagedigital',
    'Submission Type: Digital and Paper No Cover Page',
    ['DIGITAL', 'PAPER_NO_COVER_PAGE'],
  );

export { formNavigationPaperNoCoverPageDigitalForm };
