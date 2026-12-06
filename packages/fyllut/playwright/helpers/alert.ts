import { expect, type Page } from '@playwright/test';

type AlertVariant = 'info' | 'warning' | 'success' | 'error';

const variantIconNames: Record<AlertVariant, RegExp> = {
  info: /^(Informasjon|Information)$/,
  warning: /^(Advarsel|Warning)$/,
  success: /^(Suksess|Success)$/,
  error: /^(Feil|Error)$/,
};

// Aksel's legacy Alert sets no ARIA role, so the container must be located by class.
const expectAlert = async (page: Page, text: string, { variant }: { variant: AlertVariant }) => {
  const alert = page.locator('.aksel-alert').filter({ hasText: text });
  await expect(alert).toHaveCount(1);
  await expect(alert).toBeVisible();
  await expect(alert.getByRole('img', { name: variantIconNames[variant] })).toBeVisible();
  return alert;
};

export { expectAlert };
