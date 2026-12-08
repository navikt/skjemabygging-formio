import { type EndpointGroup, json } from '../endpoint';

const loggingEndpoints = {
  'teamLogs.log': { method: 'post', path: '/team-logs', respond: json({ status: 'logged' }) },
  'umami.event': { method: 'post', path: '/umami', respond: json({}) },
} satisfies EndpointGroup;

export { loggingEndpoints };
