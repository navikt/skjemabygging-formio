import { type EndpointGroup, json } from '../endpoint';
import navUnits from './data/nav-units.json';

const norg2Endpoints = {
  'norg2.navUnits': { method: 'get', path: '/norg2/api/v1/enhet', respond: json(navUnits) },
} satisfies EndpointGroup;

export { norg2Endpoints };
