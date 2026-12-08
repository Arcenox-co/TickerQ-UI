export const docsVersions = {
  '5.x': {
    label: '5.x · Commercial',
    baseUrl: '/docs/5.x',
    contentDir: 'content/docs-5x',
  },
  legacy: {
    label: 'Legacy · Open-source releases',
    baseUrl: '/docs',
    contentDir: 'content/docs',
  },
} as const;

export type DocsVersion = keyof typeof docsVersions;

export function isDocsVersion(value: unknown): value is DocsVersion {
  return value === '5.x' || value === 'legacy';
}

export function docsVersionFromPath(path: string): DocsVersion {
  return path === '/docs' || path === '/docs/' || path === '/docs/5.x' || path.startsWith('/docs/5.x/') ? '5.x' : 'legacy';
}

export function versionDestination(path: string, target: DocsVersion, availableUrls: readonly string[]): string {
  const home = target === 'legacy' ? '/docs/legacy' : docsVersions['5.x'].baseUrl;
  if (['/docs', '/docs/5.x', '/docs/legacy'].includes(path.replace(/\/$/, ''))) return home;

  const current = docsVersionFromPath(path);
  const suffix = path.slice(docsVersions[current].baseUrl.length).replace(/\/$/, '');
  const candidate = `${docsVersions[target].baseUrl}${suffix}`;
  return availableUrls.includes(candidate) ? candidate : home;
}

export const packageTargets = [8, 9, 10, 11] as const;
const stablePackageSuffix = '6.0';

export function stablePackageVersion(target: number | 'x') {
  return `${target}.${stablePackageSuffix}`;
}

export const stablePackageSummary = `Stable ${stablePackageVersion('x')} for .NET ${packageTargets[0]}–${packageTargets[packageTargets.length - 1]}`;
