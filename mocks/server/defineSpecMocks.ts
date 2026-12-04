import type { SpecMocks } from './types';

/**
 * Typed default export for a spec folder's mocks.ts. The mock server loads the file at startup.
 * Form paths must start with the spec folder's prefix, for example `componentsbankaccount` for
 * `components/bank-account`, so forms from different specs never share a path.
 */
const defineSpecMocks = <T extends SpecMocks>(mocks: T): T => mocks;

export { defineSpecMocks };
