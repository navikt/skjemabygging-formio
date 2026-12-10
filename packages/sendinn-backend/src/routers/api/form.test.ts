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
  it('ignores the query revision with the published source', async () => {
    config.contentSource = 'published';
    expect(await requestedRevision()).toBeUndefined();
  });
});
