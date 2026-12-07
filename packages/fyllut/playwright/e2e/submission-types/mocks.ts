import { defineSpecMocks } from '@mocks/builders';
import {
  customDownloadButtonTextForm,
  subTypesDigitalDigitalNoLoginForm,
  subTypesDigitalForm,
  subTypesDigitalNoLoginForm,
  subTypesNoneForm,
  subTypesPaperDigitalForm,
  subTypesPaperDigitalNoLoginForm,
  subTypesPaperForm,
  subTypesPaperNoCoverPageStaticPdfForm,
  subTypesPaperNoLoginForm,
  withTranslations,
} from './form';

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
