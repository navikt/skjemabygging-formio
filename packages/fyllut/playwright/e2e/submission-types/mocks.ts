import { defineSpecMocks } from '@mocks/builders';
import { customDownloadButtonTextForm } from './forms/submissiontypescustomdownload';

import { subTypesDigitalDigitalNoLoginForm } from './forms/submissiontypesdigitaldigitalnologin';

import { subTypesDigitalForm } from './forms/submissiontypesdigital';

import { subTypesDigitalNoLoginForm } from './forms/submissiontypesdigitalnologin';

import { subTypesNoneForm } from './forms/submissiontypesnone';

import { subTypesPaperDigitalForm } from './forms/submissiontypespaperdigital';

import { subTypesPaperDigitalNoLoginForm } from './forms/submissiontypespaperdigitalnologin';

import { subTypesPaperForm } from './forms/submissiontypespaper';

import { subTypesPaperNoCoverPageStaticPdfForm } from './forms/submissiontypespapernocoverpagestaticpdf';

import { subTypesPaperNoLoginForm } from './forms/submissiontypespapernologin';

import { withTranslations } from './forms/shared';

export default defineSpecMocks({
  forms: [
    withTranslations(customDownloadButtonTextForm()),
    withTranslations(subTypesPaperForm()),
    withTranslations(subTypesDigitalForm()),
    withTranslations(subTypesDigitalNoLoginForm()),
    withTranslations(subTypesPaperDigitalForm()),
    withTranslations(subTypesPaperNoLoginForm()),
    withTranslations(subTypesDigitalDigitalNoLoginForm()),
    withTranslations(subTypesPaperDigitalNoLoginForm()),
    withTranslations(subTypesNoneForm()),
    withTranslations(subTypesPaperNoCoverPageStaticPdfForm()),
  ],
});
