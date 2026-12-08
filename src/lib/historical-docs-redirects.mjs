// Paths from the former VitePress navigation, grouped by their original section.
const archivedGuides = {
  'introduction/what-is-tickerq': 'what-is-tickerq',
  'getting-started/installation': 'getting-started/installation',
  'getting-started/quick-start': 'getting-started/quick-start',
  'concepts/job-types': 'what-is-tickerq#two-job-types',
  'concepts/job-chaining': 'guides/job-chaining',
  'concepts/job-priorities': 'guides/defining-jobs/priorities',
  'concepts/constructor-injection': 'guides/defining-jobs/constructor-injection',
  'concepts/error-handling': 'guides/error-handling',

  'features/entity-framework': 'entity-framework',
  'features/entity-framework/installation': 'entity-framework/installation',
  'features/entity-framework/setup/index': 'entity-framework/dbcontext',
  'features/entity-framework/setup/built-in-dbcontext': 'entity-framework/dbcontext#option-1-dedicated-tickerqdbcontext',
  'features/entity-framework/setup/application-dbcontext': 'entity-framework/dbcontext#option-2-application-dbcontext',
  'features/entity-framework/setup/custom-entities': 'entity-framework/custom-entities',
  'features/entity-framework/migrations': 'entity-framework/migrations',
  'features/dashboard': 'dashboard',
  'features/dashboard/installation': 'dashboard/installation',
  'features/dashboard/setup': 'dashboard/customization',
  'features/dashboard/authentication': 'dashboard/authentication',
  'features/redis': 'redis',
  'features/opentelemetry': 'opentelemetry',

  'api-reference/configuration/index': 'guides/configuration',
  'api-reference/configuration/core-configuration': 'guides/configuration',
  'api-reference/configuration/core-configuration/scheduler-configuration': 'guides/configuration#scheduler-options',
  'api-reference/configuration/core-configuration/exception-handling': 'guides/error-handling#global-exception-handler',
  'api-reference/configuration/core-configuration/start-mode': 'guides/configuration#start-modes',
  'api-reference/configuration/entity-framework-configuration': 'entity-framework/dbcontext',
  'api-reference/configuration/entity-framework-configuration/dbcontext-setup': 'entity-framework/dbcontext',
  'api-reference/configuration/entity-framework-configuration/connection-pooling': 'entity-framework/dbcontext#pool-size',
  'api-reference/configuration/seeding/index': 'guides/configuration#seeding',
  'api-reference/configuration/seeding/automatic-seeding': 'guides/configuration#automatic-cron-seeding',
  'api-reference/configuration/seeding/custom-seeding': 'guides/configuration#custom-seeding',
  'api-reference/configuration/seeding/disable-seeding': 'guides/configuration#automatic-cron-seeding',
  'api-reference/configuration/dashboard-configuration': 'dashboard/customization',
  'api-reference/configuration/dashboard-configuration/basic-setup': 'dashboard/installation#register',
  'api-reference/configuration/dashboard-configuration/authentication': 'dashboard/authentication',
  'api-reference/configuration/redis-configuration': 'redis/configuration',
  'api-reference/configuration/opentelemetry-configuration': 'opentelemetry',

  'api-reference/attributes': 'api-reference/attributes',
  'api-reference/context': 'api-reference/context',
  'api-reference/managers/index': 'api-reference/managers',
  'api-reference/managers/time-ticker-manager': 'api-reference/managers#itimetickermanagerttimeticker',
  'api-reference/managers/cron-ticker-manager': 'api-reference/managers#icrontickermanagertcronticker',
  'api-reference/managers/ticker-result': 'api-reference/managers#tickerresulttentity',
  'api-reference/entities/index': 'api-reference/entities',
  'api-reference/entities/base-entity': 'api-reference/entities#basetickerentity',
  'api-reference/entities/time-ticker-entity': 'api-reference/entities#timetickerentitytticker',
  'api-reference/entities/cron-ticker-entity': 'api-reference/entities#crontickerentity',
  'api-reference/entities/cron-occurrence-entity': 'api-reference/entities#crontickeroccurrenceentitytcronticker',
  'api-reference/entities/enums': 'api-reference/enums',
  'api-reference/entities/custom-entities': 'entity-framework/custom-entities',
  'api-reference/ticker-helper': 'api-reference/helpers#tickerhelper',
  'api-reference/fluent-chain-builder': 'guides/job-chaining#fluent-builder',
  'api-reference/pagination-result': 'api-reference/helpers#paginationresultt',
  'api-reference/exception-handling': 'guides/error-handling',

  'examples/complete-example': 'examples/complete-example',
  'examples/cookbook/email-notifications': 'examples/patterns#delayed-email-after-registration',
  'examples/cookbook/workflow-orchestration': 'examples/patterns#job-chaining-pipeline',
  'examples/cookbook/scheduled-reports': 'examples/patterns#daily-report-with-cron-attribute',
  'examples/cookbook/retry-strategies': 'guides/error-handling#retries',
  'releases/index': 'releases',
  'releases/v10.2.0': 'releases/v2.0',
};

// These articles have no equivalent in the local archive. Use the exact historical edition.
const originalDocs = 'https://github.com/Arcenox-co/TickerQ-UI/blob/53e5ae71ee156e07bcbaab4a6b2cd9f7fa90be33/docs';
const originalArticles = [
  'concepts/job-fundamentals',
  'api-reference/diagnostics',
  'api-reference/host-scheduler',
  'features/hub/index',
  'features/hub/getting-started',
  'features/hub/applications',
  'features/hub/nodes',
  'features/hub/sdk',
  'features/hub/remote-executor',
  'troubleshooting/common-issues',
  'troubleshooting/debugging',
  'examples/cookbook/index',
  'examples/cookbook/api-polling',
  'examples/cookbook/batch-processing',
  'examples/cookbook/data-synchronization',
  'examples/cookbook/database-cleanup',
  'examples/cookbook/scheduled-maintenance',
];

export function historicalDocsRedirects() {
  const articles = [
    ...Object.entries(archivedGuides).map(([slug, guide]) => [slug, `/docs/legacy/${guide}`]),
    ...originalArticles.map(slug => [slug, `${originalDocs}/${slug}.md`]),
  ];
  return articles.flatMap(([slug, destination]) => {
    const paths = [`/${slug}`, `/${slug}.html`];
    if (slug.endsWith('/index')) {
      const directory = slug.slice(0, -'/index'.length);
      paths.push(`/${directory}`, `/${directory}/`, `/${directory}.html`);
    }
    return paths.map(source => ({ source, destination, permanent: true }));
  });
}
