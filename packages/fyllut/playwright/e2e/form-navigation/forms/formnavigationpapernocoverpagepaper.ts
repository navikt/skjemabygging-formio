import { createPaperNoCoverPageVariant } from './shared';

const formNavigationPaperNoCoverPagePaperForm = () =>
  createPaperNoCoverPageVariant(
    'formnavigationpapernocoverpagepaper',
    'Submission Type: Paper and Paper No Cover Page',
    ['PAPER', 'PAPER_NO_COVER_PAGE'],
  );

export { formNavigationPaperNoCoverPagePaperForm };
