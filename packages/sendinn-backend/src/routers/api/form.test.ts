import { Request, Response } from 'express';
import { config } from '../../config/config';
import { sendinnFormService } from '../../services';
import { getForm } from './form';

vi.mock('../../services', () => ({ sendinnFormService: { getForm: vi.fn() } }));
vi.mock('../../config/config', () => ({ config: { contentSource: 'latest' } }));

const requestedRevision = async () => {
  const req = { params: { formPath: 'nav123456' }, query: { revision: '7' } } as unknown as Request;
  await getForm(req, { json: vi.fn() } as unknown as Response);
  return vi.mocked(sendinnFormService.getForm).mock.lastCall?.[0].revision;
};

describe('getForm', () => {
  it.each([
    ['latest', 7],
    ['published', undefined],
  ] as const)('uses the revision from the query with the %s source: %s', async (contentSource, expected) => {
    config.contentSource = contentSource;
    expect(await requestedRevision()).toBe(expected);
  });
});
