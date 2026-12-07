import { createInterface } from 'node:readline';

const help = `Mock commands:
  list                             Endpoint variants, drafts and the forms from spec folders
  endpoints                        Endpoint ids that use, set and unset accept
  state                            Active overrides and drafts saved during the run
  requests [endpoint]              Requests recorded during the run
  use <endpoint> <variant>         Activate a named variant, for example use registerData.activities form-stepper/two-activities
  set <endpoint> <status> [json]   Override one endpoint, for example set registerData.activities 200 []
  unset <endpoint>                 Remove the override for one endpoint
  clear                            Remove all overrides
  reset                            Restore seeded forms and drafts, clear overrides and recorded requests
  help                             Show this list`;

const request = async (adminURL, method, path, body) => {
  const response = await fetch(`${adminURL}${path}`, {
    method,
    headers: body === undefined ? {} : { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(5000),
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : undefined;
  if (!response.ok) throw new Error(data?.message ?? `HTTP ${response.status}`);
  return data;
};

const printList = ({ forms, drafts, variants }) => {
  console.log('Endpoint variants:');
  variants.forEach(({ endpoint, id }) => console.log(`  ${endpoint}  ${id}`));
  console.log('Drafts:');
  drafts.forEach(({ innsendingsId, owner }) => console.log(`  ${innsendingsId}  ${owner}`));
  console.log('Forms:');
  forms.forEach(({ path, title }) => console.log(`  ${path}  ${title}`));
};

const parseResponse = (status, body) => {
  const response = { status: Number(status) };
  if (!Number.isInteger(response.status)) throw new Error(`Status must be a number, got ${status}`);
  if (!body) return response;
  try {
    return { ...response, json: JSON.parse(body) };
  } catch {
    return { ...response, text: body };
  }
};

const formatOverride = (entry) => (entry.variant ? entry.variant : (entry.status ?? 'default'));

const commands = {
  help: async () => console.log(help),
  list: async (adminURL) => printList(await request(adminURL, 'GET', '/catalogue')),
  endpoints: async (adminURL) => {
    const { endpoints } = await request(adminURL, 'GET', '/catalogue');
    endpoints.forEach((id) => console.log(`  ${id}`));
  },
  state: async (adminURL) => {
    const { overrides, drafts } = await request(adminURL, 'GET', '/state');
    console.log(
      `Overrides: ${overrides.map(([id, entry]) => `${id} (${formatOverride(entry)})`).join(', ') || 'none'}`,
    );
    console.log(
      `Drafts saved during the run: ${drafts.map(({ innsendingsId }) => innsendingsId).join(', ') || 'none'}`,
    );
  },
  requests: async (adminURL, [endpoint]) => {
    const query = endpoint ? `?endpoint=${encodeURIComponent(endpoint)}` : '';
    const requests = await request(adminURL, 'GET', `/requests${query}`);
    if (!requests.length) {
      console.log('No recorded requests');
      return;
    }
    requests.forEach(({ endpoint: id, method, path }, index) => console.log(`  [${index}] ${id}  ${method} ${path}`));
  },
  use: async (adminURL, [endpoint, variant]) => {
    if (!endpoint || !variant) throw new Error('Usage: use <endpoint> <variant>');
    await request(adminURL, 'PUT', `/endpoints/${endpoint}`, { variant });
    console.log(`${endpoint} uses variant ${variant}`);
  },
  set: async (adminURL, [id, status, ...body]) => {
    if (!id || !status) throw new Error('Usage: set <endpoint> <status> [json]');
    await request(adminURL, 'PUT', `/endpoints/${id}`, parseResponse(status, body.join(' ')));
    console.log(`${id} answers ${status}`);
  },
  unset: async (adminURL, [id]) => {
    if (!id) throw new Error('Usage: unset <endpoint>');
    await request(adminURL, 'DELETE', `/endpoints/${id}`);
    console.log(`${id} answers as before`);
  },
  clear: async (adminURL) => {
    await request(adminURL, 'DELETE', '/endpoints');
    console.log('All overrides removed');
  },
  reset: async (adminURL) => {
    await request(adminURL, 'POST', '/reset');
    console.log('Overrides, saved drafts and recorded requests reset');
  },
};

/** Reads mock commands from the terminal and sends them to the admin API of mocks/server. */
const startMockConsole = (adminURL) => {
  console.log('Type help for mock commands.');
  const lines = createInterface({ input: process.stdin, terminal: false });
  lines.on('line', async (line) => {
    const [name, ...args] = line.trim().split(/\s+/);
    if (!name) return;
    const command = commands[name];
    if (!command) {
      console.log(`Unknown command ${name}. Type help for mock commands.`);
      return;
    }
    try {
      await command(adminURL, args);
    } catch (error) {
      console.log(`${name} failed: ${error.message}`);
    }
  });
};

export { startMockConsole };
