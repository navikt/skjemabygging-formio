import { type EndpointGroup, json } from '../endpoint';

const registerDataEndpoints = {
  'registerData.activities': {
    method: 'get',
    path: '/register-data/api/ekstern/aktivitet',
    respond: json([
      { tekst: 'Aktivitet 1', id: 'activity1', type: 'BOUTGIFTER' },
      { tekst: 'Aktivitet 2', id: 'activity2', type: 'UTDANNING' },
      { tekst: 'Aktivitet 3', id: 'activity3', type: 'TILTAK' },
    ]),
  },
} satisfies EndpointGroup;

export { registerDataEndpoints };
