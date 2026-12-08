import { alert, form, getMockTranslationsFromForm, panel } from '@mocks/builders/form';

const alertForm = () => {
  const formNumber = 'alert';

  return form({
    title: 'Alert component test form',
    formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Visning',
        components: [
          alert({
            content: '<p>Info melding</p>',
            alerttype: 'info',
            textDisplay: 'form',
          }),
          alert({
            content: '<p>Advarsel melding</p>',
            alerttype: 'warning',
            textDisplay: 'form',
          }),
          alert({
            content: '<p>Suksess melding</p>',
            alerttype: 'success',
            textDisplay: 'formPdf',
          }),
          alert({
            content: '<p>Feil melding</p>',
            alerttype: 'error',
            textDisplay: 'form',
          }),
          {
            ...alert({
              content: '<p>Norsk variant melding</p>',
              textDisplay: 'form',
            }),
            alerttype: 'suksess',
          },
          alert({
            content: '<p>Inline melding</p>',
            isInline: true,
            textDisplay: 'form',
          }),
          alert({
            content: '<h1>Varseltittel</h1><a href="https://www.nav.no/">Varsellenke</a>',
            alerttype: 'info',
            textDisplay: 'form',
          }),
          // textDisplay: 'pdf' requires hidden: true (set by form builder calculateValue).
          {
            ...alert({
              content: '<p>Kun i PDF</p>',
              textDisplay: 'pdf',
            }),
            hidden: true,
          },
        ],
      }),
    ],
  });
};

const alertTranslations = () => getMockTranslationsFromForm(alertForm());

export { alertForm, alertTranslations };
