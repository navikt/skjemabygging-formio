import { fixupPluginRules } from '@eslint/compat';
import { default as eslint } from '@eslint/js';
import tsParser from '@typescript-eslint/parser';
import vitest from '@vitest/eslint-plugin';
import prettierConfig from 'eslint-config-prettier';
import pluginChaiFriendly from 'eslint-plugin-chai-friendly';
import pluginCypress from 'eslint-plugin-cypress';
import _import from 'eslint-plugin-import';
import pluginMocha from 'eslint-plugin-mocha';
import pluginPlaywright from 'eslint-plugin-playwright';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// The new renderer and Sendinn must not depend on Formio, directly or through shared-domain's Formio-based utils.
const noFormioPaths = [
  {
    name: '@navikt/skjemadigitalisering-shared-domain',
    importNames: ['navFormioUtils', 'checkCondition', 'checkCustomConditional', 'formioFormsApiUtils'],
    message: 'These depend on Formio. Use scriptEvaluationUtils, or Form without mapping to NavFormType.',
  },
];
const noFormioPatterns = [
  { group: ['formiojs', 'formiojs/*'], message: 'Formio is only used by the legacy renderer.' },
];
const noSendinnLegacyPatterns = [
  ...noFormioPatterns,
  {
    group: ['@navikt/skjemadigitalisering-shared-components', '@navikt/skjemadigitalisering-shared-components/*'],
    message: 'shared-components is legacy. Move what you need to shared-frontend/src/app.',
  },
  {
    group: ['**/fyllut', '**/fyllut/**'],
    message: 'Do not depend on shared-frontend/src/fyllut from sendinn or the app shell.',
  },
];
const noDirectPlaywrightPaths = [
  {
    name: '@playwright/test',
    message: "Import from '@test' instead of '@playwright/test'.",
  },
];
const noRelativeFixturesPatterns = [
  {
    group: ['**/fixtures/test', '**/fixtures/test.ts'],
    message: "Import from '@test' instead of a relative path to fixtures/test.",
  },
];

export default tseslint.config(
  {
    ignores: ['**/src/template/**', '**/dist/**', '**/build/**', '**/node_modules/**'],
  },
  prettierConfig,
  eslint.configs.recommended,
  pluginCypress.configs.recommended,
  pluginCypress.configs.globals,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.mjs'],
    plugins: {
      '@typescript-eslint': tseslint.plugin,
      react,
      vitest,
      cypress: pluginCypress,
      'chai-friendly': pluginChaiFriendly,

      // TODO: Replace (and remove compatability packages in package.json) when flat config is supported in these plugins
      'react-hooks': fixupPluginRules(reactHooks),
      import: fixupPluginRules(_import),
    },

    languageOptions: {
      globals: {
        ...vitest.environments.env.globals,
        ...globals.browser,
        ...globals.node,
        fetchMock: true,
        FormioUtils: true,
      },

      parser: tsParser,
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },

    rules: {
      ...vitest.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,

      // Errors
      'no-unused-labels': 'error', // Should not have any unused labels
      'import/no-duplicates': 'error', // Should not import the same module twice (should be handled automatically by prettier-plugin-organize-imports)

      // Ignores unused variables starting with _ or $
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          ignoreRestSiblings: true,
          argsIgnorePattern: '^[_$].*',
          varsIgnorePattern: '^[_$].*',
          caughtErrorsIgnorePattern: '^[_$].*',
        },
      ],

      // There was an error with a missing key that crashed the app
      'react/jsx-key': [
        'error',
        {
          checkFragmentShorthand: true,
        },
      ],

      // Should not import from shared components or domain
      'import/no-internal-modules': [
        'error',
        {
          forbid: ['@navikt/skjemadigitalisering-shared-@(components|domain)/**'],
        },
      ],

      // Warnings
      '@typescript-eslint/ban-ts-comment': 'warn', // No @ts-ignore or @ts-nocheck comments

      'react-hooks/set-state-in-effect': 'error',
      'react-hooks/static-components': 'error',
      'react-hooks/immutability': 'error',
      'react-hooks/refs': 'error',
      'vitest/prefer-called-exactly-once-with': 'off', // toHaveBeenCalledExactlyOnceWith does not exist in jest
      'vitest/expect-expect': 'off', // Cypress tests don't necessarily use expect
      '@typescript-eslint/no-explicit-any': 'off', // Explicit any's
    },
  },
  {
    files: ['packages/sendinn/**', 'packages/shared-frontend/**'],
    rules: {
      'no-restricted-imports': ['error', { paths: noFormioPaths, patterns: noFormioPatterns }],
    },
  },
  {
    // Sendinn and the host-independent app shell must not depend on legacy shared-components or fyllut-specific code
    files: ['packages/sendinn/**', 'packages/shared-frontend/src/app/**', 'packages/shared-frontend/src/sendinn/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: noFormioPaths,
          patterns: noSendinnLegacyPatterns,
        },
      ],
    },
  },
  {
    files: ['**/cypress/e2e/**'],
    ...pluginMocha.configs.recommended,
    rules: {
      '@typescript-eslint/no-unused-expressions': 'off',
      'mocha/no-exclusive-tests': 'error',
      'vitest/valid-expect': 'off', // Cypress uses Chai assertions, e.g. expect(x).to.be.closeTo(...)
      'vitest/valid-expect-in-promise': 'off', // Cypress chains are not promises and must not be returned or awaited
    },
  },
  {
    files: [
      'packages/fyllut/playwright/**/*.ts',
      'packages/fyllut/playwright.config.ts',
      'packages/sendinn/playwright/**/*.ts',
      'packages/sendinn/playwright.config.ts',
      'playwright/**/*.ts',
    ],
    languageOptions: {
      parserOptions: {
        project: ['./packages/fyllut/playwright/tsconfig.json', './packages/sendinn/playwright/tsconfig.json'],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // Playwright's use() and useRouteVariant() are fixture helpers, not React hooks.
      'react-hooks/rules-of-hooks': 'off',
      '@typescript-eslint/no-floating-promises': 'error',
    },
  },
  {
    files: ['packages/fyllut/playwright/**/*.ts'],
    ignores: ['**/fixtures/test.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: noDirectPlaywrightPaths,
          patterns: noRelativeFixturesPatterns,
        },
      ],
    },
  },
  {
    files: ['packages/sendinn/playwright/**/*.ts'],
    ignores: ['**/fixtures/test.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [...noFormioPaths, ...noDirectPlaywrightPaths],
          patterns: [...noSendinnLegacyPatterns, ...noRelativeFixturesPatterns],
        },
      ],
    },
  },
  {
    // See .github/skills/testing/references/playwright.md. CSS selectors belong in shared helpers, not in specs.
    files: ['packages/fyllut/playwright/e2e/**/*.spec.ts', 'packages/sendinn/playwright/e2e/**/*.spec.ts'],
    ...pluginPlaywright.configs['flat/recommended'],
    rules: {
      ...pluginPlaywright.configs['flat/recommended'].rules,
      'no-restricted-syntax': [
        'error',
        {
          selector: "CallExpression[callee.type='MemberExpression'][callee.property.name='locator']",
          message:
            'Find elements by role, label, placeholder, text, alt text, title or test ID. Move CSS selectors to a shared helper in playwright/helpers/.',
        },
      ],
      'playwright/expect-expect': ['warn', { assertFunctionPatterns: ['^expect[A-Z]'] }],
      'playwright/no-element-handle': 'error',
      'playwright/no-eval': 'error',
      'playwright/no-wait-for-selector': 'error',
      'playwright/no-wait-for-timeout': 'error',
      'playwright/prefer-locator': 'error',
    },
  },
);
