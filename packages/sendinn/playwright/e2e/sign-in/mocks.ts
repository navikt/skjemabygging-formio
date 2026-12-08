import { defineSpecMocks } from '@mocks/builders';

export default defineSpecMocks({
  endpoints: {
    'auth.texasIntrospect': {
      'expired-session': { json: { active: false, error: 'token is expired' } },
      'substantial-level': { json: { active: true, acr: 'idporten-loa-substantial', pid: '12345678911' } },
    },
  },
});
