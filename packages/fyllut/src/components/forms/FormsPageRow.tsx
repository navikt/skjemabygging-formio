import { makeStyles, useAppConfig } from '@navikt/skjemadigitalisering-shared-components';
import {
  FormsResponseForm,
  navFormUtils,
  SubmissionType,
  submissionTypesUtils,
} from '@navikt/skjemadigitalisering-shared-domain';
import { updateSearch } from '@navikt/skjemadigitalisering-shared-frontend';
import { useLocation } from 'react-router';

interface FormRowProps {
  form: FormsResponseForm;
}

const useStyles = makeStyles({
  skjemanummer: {
    textWrap: 'nowrap',
    paddingRight: '50px',
    verticalAlign: 'top',
  },
});

const FormsPageRow = ({ form }: FormRowProps) => {
  const { config, baseUrl } = useAppConfig();
  const { search } = useLocation();
  const styles = useStyles();
  const paper = navFormUtils.isSubmissionMethodAllowed('paper', form);
  const digital = navFormUtils.isSubmissionMethodAllowed('digital', form);
  const paperNoCoverPage = submissionTypesUtils.isPaperNoCoverPageSubmission(form.properties.submissionTypes);
  const staticPdf = submissionTypesUtils.isStaticPdf(form.properties.submissionTypes);
  const noDigitalLogin = submissionTypesUtils.isDigitalNoLoginSubmission(form.properties.submissionTypes);
  const noDigitalLoginOnly = submissionTypesUtils.isDigitalNoLoginSubmissionOnly(form.properties.submissionTypes);
  const isDevelopment = config?.isDevelopment;
  const staticPdfOnly = submissionTypesUtils.isStaticPdfOnly(form.properties.submissionTypes);
  const withSub = (submissionType?: SubmissionType) => {
    const sub = submissionType ? submissionTypesUtils.asMethod(submissionType) : undefined;
    return updateSearch(search, { sub });
  };
  let skjemaPath = `${baseUrl}/${form.path}`;
  if (staticPdfOnly) {
    skjemaPath += `/pdf${search}`;
  } else if (noDigitalLoginOnly) {
    skjemaPath += `/legitimasjon${withSub('DIGITAL_NO_LOGIN')}`;
  } else if (form.properties.submissionTypes?.length === 1) {
    skjemaPath += withSub(form.properties.submissionTypes[0]);
  } else {
    skjemaPath += search;
  }

  return (
    <tr>
      <td className={styles.skjemanummer}>
        <a href={skjemaPath}>{form.properties.skjemanummer}</a>
      </td>
      <td>
        <a href={skjemaPath}>{form.title}</a>
      </td>
      {isDevelopment && (
        <>
          <td>
            {paper && (
              <span>
                [<a href={`/fyllut/${form.path}${updateSearch(search, { sub: 'paper' })}`}>papir</a>]
              </span>
            )}
          </td>
          <td>
            {digital && (
              <span>
                [<a href={`/fyllut/${form.path}${updateSearch(search, { sub: 'digital' })}`}>digital</a>]
              </span>
            )}
          </td>
          <td>
            {noDigitalLogin && (
              <span>
                [
                <a href={`/fyllut/${form.path}/legitimasjon${updateSearch(search, { sub: 'digitalnologin' })}`}>
                  uinnlogget
                </a>
                ]
              </span>
            )}
          </td>
          <td>
            {paperNoCoverPage && (
              <span>
                [
                <a href={`/fyllut/${form.path}${updateSearch(search, { sub: 'papernocoverpage' })}`}>
                  papir (u/førsteside)
                </a>
                ]
              </span>
            )}
          </td>
          <td>
            {staticPdf && (
              <span>
                [<a href={`/fyllut/${form.path}/pdf${search}`}>pdf</a>]
              </span>
            )}
          </td>
        </>
      )}
    </tr>
  );
};

export default FormsPageRow;
