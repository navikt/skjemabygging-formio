import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, sep } from 'node:path';
import { allForms } from '../routes/formio-api';
import type { SpecCoverPageBody, SpecData, SpecDraft, SpecForm } from './types';

type KeyKind = 'form path' | 'form number' | 'innsendingsId' | 'cover page body';

interface Owned<T> {
  owner: string;
  value: T;
}

interface SpecDataRegistry {
  findForm: (formPath: string) => SpecForm | undefined;
  findDraft: (innsendingsId: string) => SpecDraft | undefined;
  findCoverPageBody: (navSkjemaId: string) => SpecCoverPageBody | undefined;
}

const SHARED_OWNER = 'shared mock data (mocks/mocks/data)';
const specRoot = __dirname;
const sharedDraftsDir = join(__dirname, '..', 'data', 'innsending-api');
const innsendingsIdPattern = /"?innsendingsId"?\s*:\s*['"]([^'"]+)['"]/g;

const toPosix = (path: string) => path.split(sep).join('/');

const getFormNumbers = (form: any): string[] =>
  [...new Set([form.skjemanummer, form.properties?.skjemanummer])].filter((value) => !!value);

// The owner is the folder path below playwright/, such as fyllut/components/bank-account.
const findSpecFolders = () =>
  readdirSync(specRoot, { recursive: true, encoding: 'utf-8' })
    .filter((file) => file.endsWith(`${sep}index.ts`) && file.split(sep).length > 2)
    .map((file) => ({ owner: toPosix(dirname(file)), file: join(specRoot, file) }))
    .sort((a, b) => a.owner.localeCompare(b.owner));

// fyllut/components/bank-account gives componentsbankaccount.
const getFormPathPrefix = (owner: string) =>
  owner
    .split('/')
    .slice(1)
    .join('')
    .replace(/[^a-z0-9]/g, '');

const findSharedInnsendingsIds = () =>
  readdirSync(sharedDraftsDir, { recursive: true, encoding: 'utf-8' })
    .filter((file) => file.endsWith('.json') || file.endsWith('.ts'))
    .flatMap((file) =>
      [...readFileSync(join(sharedDraftsDir, file), 'utf-8').matchAll(innsendingsIdPattern)].map((match) => match[1]),
    );

const createRegistry = (): SpecDataRegistry => {
  const errors: string[] = [];
  const owners = new Map<string, string>();
  const forms = new Map<string, Owned<SpecForm>>();
  const drafts = new Map<string, Owned<SpecDraft>>();
  const coverPageBodies = new Map<string, Owned<SpecCoverPageBody>>();

  const claim = (kind: KeyKind, key: string, owner: string) => {
    const id = `${kind}:${key}`;
    const existing = owners.get(id);
    if (existing && existing !== owner) {
      errors.push(`The ${kind} "${key}" is claimed by ${existing} and ${owner}.`);
      return false;
    }
    owners.set(id, owner);
    return true;
  };

  allForms.forEach(({ form }) => {
    owners.set(`form path:${form.path}`, SHARED_OWNER);
    getFormNumbers(form).forEach((formNumber) => owners.set(`form number:${formNumber}`, SHARED_OWNER));
  });
  findSharedInnsendingsIds().forEach((innsendingsId) => owners.set(`innsendingsId:${innsendingsId}`, SHARED_OWNER));

  findSpecFolders().forEach(({ owner, file }) => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const data: SpecData = require(file).default;
    const formPathPrefix = getFormPathPrefix(owner);
    const ownFormNumbers = new Set<string>();

    data.forms?.forEach((specForm) => {
      const { path } = specForm.form;
      if (!path.startsWith(formPathPrefix)) {
        errors.push(`The form path "${path}" in ${owner} must start with "${formPathPrefix}".`);
      }
      // vite-plugin-html treats /fyllut/static* as static files in dev mode, so the form would not load.
      if (path.startsWith('static')) {
        errors.push(`The form path "${path}" in ${owner} must not start with "static". Rename the folder.`);
      }
      if (claim('form path', path, owner)) forms.set(path, { owner, value: specForm });
      getFormNumbers(specForm.form).forEach((formNumber) => {
        claim('form number', formNumber, owner);
        ownFormNumbers.add(formNumber);
      });
    });

    data.drafts?.forEach((draft) => {
      if (!ownFormNumbers.has(draft.skjemanr)) {
        errors.push(
          `The draft "${draft.innsendingsId}" in ${owner} uses the form number "${draft.skjemanr}", which the folder does not own.`,
        );
      }
      if (claim('innsendingsId', draft.innsendingsId, owner)) drafts.set(draft.innsendingsId, { owner, value: draft });
    });

    data.coverPageBodies?.forEach((coverPageBody) => {
      const { navSkjemaId } = coverPageBody.body;
      if (!ownFormNumbers.has(navSkjemaId)) {
        errors.push(
          `The cover page body in ${owner} uses the form number "${navSkjemaId}", which the folder does not own.`,
        );
      }
      if (claim('cover page body', navSkjemaId, owner))
        coverPageBodies.set(navSkjemaId, { owner, value: coverPageBody });
    });
  });

  if (errors.length) {
    throw new Error(`Invalid Playwright mock data in mocks/mocks/playwright:\n- ${errors.join('\n- ')}`);
  }

  return {
    findForm: (formPath) => forms.get(formPath)?.value,
    findDraft: (innsendingsId) => drafts.get(innsendingsId)?.value,
    findCoverPageBody: (navSkjemaId) => coverPageBodies.get(navSkjemaId)?.value,
  };
};

let registry: SpecDataRegistry | undefined;

const loadSpecData = () => {
  registry ??= createRegistry();
  return registry;
};

export { loadSpecData };
