type Mismatch = { path: string; expected: unknown; actual: unknown };

const isObject = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object';

const removePath = (value: unknown, keys: string[]) => {
  if (Array.isArray(value)) {
    value.forEach((item) => removePath(item, keys));
    return;
  }
  if (!isObject(value)) return;
  const [key, ...rest] = keys;
  if (rest.length === 0) delete value[key];
  else removePath(value[key], rest);
};

const withoutPaths = (value: unknown, exclude: string[]) => {
  if (value === undefined) return value;
  const copy: unknown = JSON.parse(JSON.stringify(value));
  exclude.forEach((path) => removePath(copy, path.split('.')));
  return copy;
};

const findMismatches = (actual: unknown, expected: unknown, path = ''): Mismatch[] => {
  if (isObject(actual) && isObject(expected)) {
    const keys = new Set([...Object.keys(actual), ...Object.keys(expected)]);
    return [...keys].flatMap((key) => findMismatches(actual[key], expected[key], path ? `${path}.${key}` : key));
  }
  return JSON.stringify(actual) === JSON.stringify(expected) ? [] : [{ path, expected, actual }];
};

/** Compares two JSON bodies and returns the paths that differ, after leaving out the excluded paths. */
const compareBodies = (actual: unknown, expected: unknown, exclude: string[] = []) =>
  findMismatches(withoutPaths(actual, exclude), withoutPaths(expected, exclude));

export { compareBodies };
export type { Mismatch };
