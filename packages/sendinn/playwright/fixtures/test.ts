import { test as base, expect, type Page } from '@playwright/test';
import { createSendinnServerConfig } from '../../../../bin/sendinn-server-config.mjs';
import { type AppFixtures, type AppWorkerFixtures, createAppFixtures } from '../../../../playwright/fixtures';

// Synthetic bearer value: the local Texas mock determines the session state.
const signedInHeaders = { Authorization: 'Bearer playwright-test-token' };

const test = base.extend<AppFixtures & { signIn: () => Promise<void> }, AppWorkerFixtures>({
  ...createAppFixtures<Page>({
    app: 'sendinn',
    createServerConfig: createSendinnServerConfig,
    expect,
  }),
  signIn: async ({ page }, use) => {
    await use(() => page.setExtraHTTPHeaders(signedInHeaders));
  },
});

const skipUnlessBuilt = () => {
  test.skip(
    process.env.SENDINN_PLAYWRIGHT_MODE !== 'built',
    'Requires compiled backend routing; Vite dev serves an SPA fallback.',
  );
};

export * from '@playwright/test';
export { signedInHeaders, skipUnlessBuilt, test };
