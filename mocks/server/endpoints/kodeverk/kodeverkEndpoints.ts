import { type EndpointGroup, json } from '../endpoint';
import areaCodes from './data/area-codes.json';
import currencies from './data/currencies.json';

const kodeverkPath = (code: string) => `/kodeverk/api/v1/kodeverk/${code}{/*rest}`;

const kodeverkEndpoints = {
  'kodeverk.currencies': { method: 'get', path: kodeverkPath('ValutaBetaling'), respond: json(currencies) },
  'kodeverk.areaCodes': { method: 'get', path: kodeverkPath('Retningsnumre'), respond: json(areaCodes) },
} satisfies EndpointGroup;

export { kodeverkEndpoints };
