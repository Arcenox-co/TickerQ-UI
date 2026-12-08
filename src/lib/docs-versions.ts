export const docsVersions = {
  '5.x': {
    label: 'Current (5.x) · Commercial',
    baseUrl: '/docs',
    contentDir: 'content/docs-5x',
  },
  legacy: {
    label: 'Legacy · Open-source releases',
    baseUrl: '/docs/legacy',
    contentDir: 'content/docs',
  },
} as const;

export type DocsVersion = keyof typeof docsVersions;

export function isDocsVersion(value: unknown): value is DocsVersion {
  return value === '5.x' || value === 'legacy';
}

export const currentDocsVersion: DocsVersion = '5.x';

export function resolveDocsRoute(slugs: string[]) {
  const [first, ...rest] = slugs;
  if (isDocsVersion(first)) return { version: first, slugs: rest };
  return { version: currentDocsVersion, slugs };
}

export function docsVersionFromPath(path: string): DocsVersion {
  return resolveDocsRoute(path.split('/').filter(Boolean).slice(1)).version;
}

export function versionDestination(slugs: string[], target: DocsVersion, availableUrls: readonly string[]): string {
  const home = docsVersions[target].baseUrl;
  const candidate = [home, ...slugs].join('/');
  return availableUrls.includes(candidate) ? candidate : home;
}

export const packageTargets = [8, 9, 10, 11] as const;
const stablePackageSuffix = '6.0';

export function stablePackageVersion(target: number | 'x') {
  return `${target}.${stablePackageSuffix}`;
}

export const stablePackageSummary = `Stable ${stablePackageVersion('x')} for .NET ${packageTargets[0]}–${packageTargets[packageTargets.length - 1]}`;
