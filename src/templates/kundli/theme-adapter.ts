import type { PageTheme } from './page-theme.ts';

/**
 * Appearance-only tokens consumed by the biodata chart renderer.
 * Layout manifests remain the source of all chart geometry.
 */
export type BiodataThemeTokens = Readonly<{
  paper: string;
  ink: string;
  accent: string;
  rule: string;
  fontDisplay: string;
  fontBody: string;
  fontDisplayWeight: number;
}>;

export function adaptBiodataTheme(theme: PageTheme): BiodataThemeTokens {
  return Object.freeze({
    paper: theme.paper,
    ink: theme.ink,
    accent: theme.accent,
    rule: theme.rule,
    fontDisplay: theme.head,
    fontBody: theme.body,
    fontDisplayWeight: theme.headWeight
  });
}
