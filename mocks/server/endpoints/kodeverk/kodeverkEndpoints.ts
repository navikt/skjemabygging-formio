import areaCodes from '../../../mocks/data/kodeverk/area-codes.json';
import currencies from '../../../mocks/data/kodeverk/currencies.json';
import unitTypes from '../../../mocks/data/kodeverk/enhetstyper.json';
import themes from '../../../mocks/data/kodeverk/temakoder.json';
import { type EndpointGroup, json } from '../endpoint';

const kodeverkPath = (code: string) => `/kodeverk/api/v1/kodeverk/${code}{/*rest}`;

const kodeverkEndpoints = {
  'kodeverk.currencies': { method: 'get', path: kodeverkPath('ValutaBetaling'), respond: json(currencies) },
  'kodeverk.themes': { method: 'get', path: kodeverkPath('TemaIFyllUt'), respond: json(themes) },
  'kodeverk.unitTypes': { method: 'get', path: kodeverkPath('EnhetstyperNorg'), respond: json(unitTypes) },
  'kodeverk.areaCodes': { method: 'get', path: kodeverkPath('Retningsnumre'), respond: json(areaCodes) },
} satisfies EndpointGroup;

export { kodeverkEndpoints };
