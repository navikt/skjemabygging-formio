import {
  base64Util,
  coverPageMapper,
  createPdfFooterVersion,
  renderApplicationPdf,
  requestUtil,
} from '@navikt/skjemadigitalisering-shared-backend';
import {
  formsApiTranslationUtils,
  SubmissionMethod,
  TranslateFunction,
} from '@navikt/skjemadigitalisering-shared-domain';
import { RequestHandler } from 'express';
import { config } from '../../../config/config';
import { logger } from '../../../logger';
import {
  applicationPdfService,
  appMetrics,
  coverPageService,
  formService,
  mergeFileService,
  recipientService,
  translationService,
} from '../../../services';

const getCoverPageTitle = (
  form: { title: string; properties: { skjemanummer: string } },
  translate: TranslateFunction,
) => {
  return `${form.properties.skjemanummer} ${translate(form.title)}`;
};

const application: RequestHandler = async (req, res, next) => {
  try {
    const { formPath, revision, language, submissionMethod } = req.body;
    const submission = requestUtil.getBodyValue<string>(req, 'submission');
    const form = await formService.getForm({
      formPath,
      revision,
      select: ['skjemanummer', 'title', 'path', 'properties', 'components', 'publicationId', 'revision', 'status'],
    });
    const submissionParsed = JSON.parse(submission);
    const translations = await translationService.getTranslations({ formPath, languageCodes: [language] });
    const pdfGeneratorToken = requestUtil.getPdfAccessToken(req);

    logger.info(`Create application pdf for ${form?.properties?.skjemanummer ?? 'unknown form'}`, {
      skjemanummer: form?.properties?.skjemanummer,
      language,
    });
    const pdfFormData = renderApplicationPdf({
      form,
      submission: submissionParsed,
      language,
      translations,
      submissionMethod: submissionMethod as SubmissionMethod | undefined,
      appConfig: {
        config: {
          gitVersion: createPdfFooterVersion(form, {
            envSlug: config.pdfFooterEnvSlug,
            gitSha: config.gitSha,
            monorepoGitSha: config.monorepoGitSha,
          }),
          isDelingslenke: config.isDelingslenke,
        },
      },
    });

    const applicationPdfBase64 = await applicationPdfService.createPdf({
      accessToken: pdfGeneratorToken,
      pdfFormData,
    });
    const fileBuffer = base64Util.requireBase64Decode(
      applicationPdfBase64,
      'Failed to decode generated application PDF',
    );
    appMetrics.paperSubmissionsCounter.increment({ source: 'ingen' });
    res.contentType('application/pdf');
    res.setHeader('Content-Disposition', `inline; filename=${encodeURIComponent(`${form.path}.pdf`)}`);
    res.send(fileBuffer);
  } catch (e) {
    next(e);
  }
};

const coverPageAndApplication: RequestHandler = async (req, res, next) => {
  try {
    const { formPath, language, enhetNummer, revision, submissionMethod } = req.body;
    const submission = requestUtil.getBodyValue<string>(req, 'submission');
    const form = await formService.getForm({
      formPath,
      revision,
      select: ['skjemanummer', 'title', 'path', 'properties', 'components', 'publicationId', 'revision', 'status'],
    });
    const submissionParsed = JSON.parse(submission);
    const translations = await translationService.getTranslations({ formPath, languageCodes: [language] });
    const translate = formsApiTranslationUtils.createTranslate(translations, language);
    const frontPageGeneratorToken = requestUtil.getAzureAccessToken(req);
    const pdfGeneratorToken = requestUtil.getPdfAccessToken(req);
    const mergePdfToken = requestUtil.getMergePdfToken(req);

    const pdfFormData = renderApplicationPdf({
      form,
      submission: submissionParsed,
      language,
      translations,
      submissionMethod: submissionMethod as SubmissionMethod | undefined,
      appConfig: {
        config: {
          gitVersion: createPdfFooterVersion(form, {
            envSlug: config.pdfFooterEnvSlug,
            gitSha: config.gitSha,
            monorepoGitSha: config.monorepoGitSha,
          }),
          isDelingslenke: config.isDelingslenke,
        },
      },
    });

    const recipient = await recipientService.getRecipient({
      recipientId: form?.properties?.mottaksadresseId,
    });
    const coverPageData = coverPageMapper.createDownloadDataFromSubmission({
      form,
      submission: submissionParsed,
      languageCode: language,
      recipient,
      unitNumber: enhetNummer,
      translate,
      submissionMethod: submissionMethod as SubmissionMethod | undefined,
    });
    const coverPageTitle = getCoverPageTitle(form, translate);
    const [coverPagePdfBase64, applicationPdfBase64] = await Promise.all([
      coverPageService.downloadCoverPage({
        accessToken: frontPageGeneratorToken,
        data: coverPageData,
        languageCode: language,
        translate,
      }),
      applicationPdfService.createPdf({
        accessToken: pdfGeneratorToken,
        pdfFormData,
      }),
    ]);
    const mergedPdfBase64 = await mergeFileService.mergeFiles({
      accessToken: mergePdfToken,
      body: {
        title: coverPageTitle,
        language,
        files: [coverPagePdfBase64, applicationPdfBase64],
      },
    });
    const fileBuffer = base64Util.requireBase64Decode(
      mergedPdfBase64,
      'Failed to decode merged cover page and application PDF',
    );
    appMetrics.paperSubmissionsCounter.increment({ source: 'fyllUt' });
    res.contentType('application/pdf');
    res.setHeader('Content-Disposition', `inline; filename=${encodeURIComponent(`${form.path}.pdf`)}`);
    res.send(fileBuffer);
  } catch (e) {
    next(e);
  }
};

const documents = {
  application,
  coverPageAndApplication,
};

export default documents;
