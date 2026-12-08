import { type EndpointGroup, json, sendJson } from '../endpoint';

const authEndpoints = {
  'auth.azureToken': {
    method: 'post',
    path: '/azure-openid/oauth2/v2.0/token',
    respond: json({ access_token: '12345' }),
  },
  // Nais Texas sidecar. Sendinn-backend calls it only for requests with a bearer token.
  'auth.texasIntrospect': {
    method: 'post',
    path: '/texas/introspect',
    respond: json({ active: true, acr: 'idporten-loa-high', pid: '12345678911' }),
  },
  // Texas issues machine-to-machine tokens, for example for the cover page request to skjemabygging-proxy.
  'auth.texasToken': {
    method: 'post',
    path: '/texas/token',
    respond: json({ access_token: 'mock-texas-token', expires_in: 3600, token_type: 'Bearer' }),
  },
  'auth.tokenxWellKnown': {
    method: 'get',
    path: '/tokenx/.well-known',
    respond: (req, res) => sendJson(res, { token_endpoint: `${req.protocol}://${req.get('host')}/tokenx/token` }),
  },
  'auth.tokenxToken': { method: 'post', path: '/tokenx/token', respond: json({ access_token: 'the-token' }) },
} satisfies EndpointGroup;

export { authEndpoints };
