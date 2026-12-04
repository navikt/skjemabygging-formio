import { type EndpointGroup, json, sendJson } from '../endpoint';

const authEndpoints = {
  'auth.azureToken': {
    method: 'post',
    path: '/azure-openid/oauth2/v2.0/token',
    respond: json({ access_token: '12345' }),
  },
  'auth.tokenxWellKnown': {
    method: 'get',
    path: '/tokenx/.well-known',
    respond: (req, res) => sendJson(res, { token_endpoint: `${req.protocol}://${req.get('host')}/tokenx/token` }),
  },
  'auth.tokenxToken': { method: 'post', path: '/tokenx/token', respond: json({ access_token: 'the-token' }) },
} satisfies EndpointGroup;

export { authEndpoints };
