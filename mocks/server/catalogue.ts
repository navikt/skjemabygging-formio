import { readdirSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isEndpointId } from './endpoints';
import type { Catalogue, MockForm, MockFormDefinition, SpecMocks } from './types';

const SPEC_MOCKS_FILE = 'mocks.ts';

/**
 * First path segments that Fyllut uses for its own routes: backend routers, deprecated endpoints, built files
 * and frontend pages. A form with one of these paths can't be opened.
 */
const RESERVED_FORM_PATHS = [
  'api',
  'internal',
  'assets',
  'config',
  'forms',
  'translations',
  'global-translations',
  '404',
  '500',
  'soknad-ikke-funnet',
  'sesjon-utlopt',
];

/** `bank-account` gives `bankaccount`. */
const toFormPathPrefix = (specId: string) => specId.toLowerCase().replace(/[^a-z0-9]/g, '');

const findFormPathProblem = (path: string, prefix: string) => {
  if (!path.startsWith(prefix)) return `form path ${path} must start with ${prefix}`;
  if (path.toLowerCase().startsWith('static')) {
    return `form path ${path} starts with "static", which the frontend serves as files under /<app>/static. Rename the folder.`;
  }
  if (RESERVED_FORM_PATHS.includes(path.toLowerCase())) {
    return `form path ${path} is a route in the app. Add more to the path or rename the folder.`;
  }
  return undefined;
};

const getFormNumbers = (form: MockFormDefinition) => {
  const properties = form.properties as { skjemanummer?: unknown } | undefined;
  return [form.skjemanummer, properties?.skjemanummer].filter((value): value is string => typeof value === 'string');
};

const findSpecMocksFiles = (specRoot: string) =>
  readdirSync(specRoot, { recursive: true, encoding: 'utf-8' })
    .filter((file) => file === SPEC_MOCKS_FILE || file.endsWith(`${sep}${SPEC_MOCKS_FILE}`))
    .sort()
    .map((file) => join(specRoot, file));

const importSpecMocks = async (file: string): Promise<SpecMocks> => {
  const module = await import(pathToFileURL(file).href);
  const mocks = module.default?.default ?? module.default;
  if (!mocks || typeof mocks !== 'object') throw new Error('has no default export from defineSpecMocks');
  return mocks;
};

/**
 * Collects the forms, drafts and endpoint variants from every mocks.ts under specRoot.
 * Throws one error that lists every broken rule, so the server never starts with ambiguous data.
 */
const loadCatalogue = async ({ repoRoot, specRoot }: { repoRoot: string; specRoot: string }): Promise<Catalogue> => {
  const catalogue: Catalogue = { forms: new Map(), drafts: new Map(), endpoints: new Map() };
  const errors: string[] = [];

  const addForm = (entry: MockForm, owner: string) => {
    const existing = catalogue.forms.get(entry.form.path);
    if (existing) errors.push(`Form path ${entry.form.path} is defined in both ${existing.owner} and ${owner}`);
    else catalogue.forms.set(entry.form.path, { ...entry, owner });
  };

  for (const file of findSpecMocksFiles(specRoot)) {
    const owner = relative(repoRoot, file).split(sep).join('/');
    const specId = relative(specRoot, dirname(file)).split(sep).join('/');
    const prefix = toFormPathPrefix(specId);
    let mocks: SpecMocks;
    try {
      mocks = await importSpecMocks(file);
    } catch (error) {
      errors.push(`${owner} could not be loaded: ${error instanceof Error ? error.message : String(error)}`);
      continue;
    }

    mocks.forms?.forEach((entry) => {
      const problem = findFormPathProblem(entry.form.path, prefix);
      if (problem) errors.push(`${owner}: ${problem}`);
      addForm(entry, owner);
    });
    // A draft for another folder's form would make this spec depend on that folder.
    const ownFormNumbers = new Set(mocks.forms?.flatMap((entry) => getFormNumbers(entry.form)));
    mocks.drafts?.forEach((draft) => {
      if (!draft.innsendingsId) {
        errors.push(`${owner}: a draft has no innsendingsId`);
        return;
      }
      if (!ownFormNumbers.has(draft.skjemanr)) {
        errors.push(
          `${owner}: draft ${draft.innsendingsId} has the form number ${draft.skjemanr}, which no form in the folder has`,
        );
      }
      const existing = catalogue.drafts.get(draft.innsendingsId);
      if (existing) errors.push(`Draft ${draft.innsendingsId} is defined in both ${existing.owner} and ${owner}`);
      else catalogue.drafts.set(draft.innsendingsId, { draft, owner });
    });
    Object.entries(mocks.endpoints ?? {}).forEach(([endpointId, variants]) => {
      if (!isEndpointId(endpointId)) {
        errors.push(`${owner}: endpoints uses unknown endpoint ${endpointId}`);
        return;
      }
      const endpointVariants = catalogue.endpoints.get(endpointId) ?? new Map();
      catalogue.endpoints.set(endpointId, endpointVariants);
      Object.entries(variants ?? {}).forEach(([name, mock]) => {
        if (name === 'default') {
          errors.push(`${owner}: endpoint ${endpointId} variant cannot be named "default"`);
          return;
        }
        if (!/^[a-z0-9-]+$/.test(name)) {
          errors.push(
            `${owner}: endpoint ${endpointId} variant name ${name} may only contain lowercase letters, digits and hyphens`,
          );
        }
        const id = `${specId}/${name}`;
        endpointVariants.set(id, { id, endpoint: endpointId, owner, mock });
      });
    });
  }

  if (errors.length) throw new Error(`The mock data has ${errors.length} problem(s):\n- ${errors.join('\n- ')}`);
  return catalogue;
};

export { loadCatalogue };
