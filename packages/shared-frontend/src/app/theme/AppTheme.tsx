import { Theme } from '@navikt/ds-react';
import { ReactNode, useLayoutEffect } from 'react';
import { useLocation } from 'react-router';

type ColorTheme = 'light' | 'dark';

interface AppThemeProps {
  children: ReactNode;
}

const readStoredTheme = (): string | null => {
  try {
    return window.localStorage.getItem('fyllut-theme');
  } catch {
    return null;
  }
};

const resolveColorTheme = (search: string): ColorTheme => {
  const theme = new URLSearchParams(search).get('theme') || readStoredTheme();
  return theme === 'dark' ? 'dark' : 'light';
};

const applyDocumentTheme = (theme: ColorTheme) => {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.classList.toggle('light', theme === 'light');
};

const AppTheme = ({ children }: AppThemeProps) => {
  const { search } = useLocation();
  const theme = resolveColorTheme(search);

  useLayoutEffect(() => {
    applyDocumentTheme(theme);
  }, [theme]);

  return <Theme theme={theme}>{children}</Theme>;
};

export { AppTheme };
export type { AppThemeProps };
