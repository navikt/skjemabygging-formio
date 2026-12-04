import { createInterface } from 'node:readline';

const help = `Mock commands:
  list                           Scenarios, drafts and the forms from spec folders
  endpoints                      Endpoint ids that set and unset accept
  state                          Active scenario, overrides and drafts saved during the run
  use <scenario>                 Activate a scenario, for example components/data-fetcher/no-activities
  use none                       Clear the scenario and keep the overrides and saved drafts
  set <endpoint> <status> [json] Override one endpoint, for example set registerData.activities 200 []
  unset <endpoint>               Remove the override for one endpoint
  clear                          Remove all overrides
  reset                          Remove the scenario, the overrides and the drafts saved during the run
  help                           Show this list`;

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

const printList = ({ forms, drafts, scenarios }) => {
  const specForms = forms.filter(({ owner }) => owner.endsWith('mocks.ts'));
  console.log('Scenarios:');
  scenarios.forEach(({ id }) => console.log(`  ${id}`));
  console.log('Drafts:');
  drafts.forEach(({ innsendingsId, owner }) => console.log(`  ${innsendingsId}  ${owner}`));
  console.log(`Forms from spec folders (${forms.length - specForms.length} shared forms not listed):`);
  specForms.forEach(({ path, title }) => console.log(`  ${path}  ${title}`));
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

const commands = {
  help: async () => console.log(help),
  list: async (adminURL) => printList(await request(adminURL, 'GET', '/catalogue')),
  endpoints: async (adminURL) => {
    const { endpoints } = await request(adminURL, 'GET', '/catalogue');
    endpoints.forEach((id) => console.log(`  ${id}`));
  },
  state: async (adminURL) => {
    const { scenario, overrides, drafts } = await request(adminURL, 'GET', '/state');
    console.log(`Scenario: ${scenario ?? 'none'}`);
    console.log(
      `Overrides: ${overrides.map(([id, { status }]) => `${id} (${status ?? 'default'})`).join(', ') || 'none'}`,
    );
    console.log(
      `Drafts saved during the run: ${drafts.map(({ innsendingsId }) => innsendingsId).join(', ') || 'none'}`,
    );
  },
  use: async (adminURL, [id]) => {
    if (!id) throw new Error('Usage: use <scenario> or use none');
    if (id === 'none') {
      await request(adminURL, 'DELETE', '/scenario');
      console.log('No scenario is active');
      return;
    }
    await request(adminURL, 'PUT', '/scenario', { id });
    console.log(`Scenario ${id} is active`);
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
    console.log('Scenario, overrides and saved drafts removed');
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
