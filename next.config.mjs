import { createRequire } from 'node:module'
import withMarkdoc from '@markdoc/next.js'

const require = createRequire(import.meta.url)

import withMetadataEnhancer from './src/markdoc/metadata-enhancer.mjs'
import withFenceAnnotations from './src/markdoc/fence-annotations.mjs'
import withCodeExamples from './src/markdoc/code-examples.mjs'

/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: process.env.BASE_PATH || "",
  output: 'export',
  trailingSlash: true,
  reactStrictMode: false,
  typescript: {
    ignoreBuildErrors: true, // For the time being
  },
  transpilePackages: [
    'swagger-ui-react',
    'swagger-client',
    'react-syntax-highlighter',
  ],
  pageExtensions: ['js', 'jsx', 'md', 'ts', 'tsx'],
  // Redirects for router pages removed from navigation (Phase C).
  // Note: redirects do not work with `output: 'export'` at runtime.
  // Production redirects are configured in the hosting layer (Caddy/nginx).
  // These serve as documentation and work in `next dev`.
  async redirects() {
    return [
      { source: '/docs/use-the-clients/', destination: '/docs/install-terminusdb-js-client/', permanent: true },
      { source: '/docs/use-the-javascript-client/', destination: '/docs/connect-with-the-javascript-client/', permanent: true },
      { source: '/docs/use-the-python-client/', destination: '/docs/connect-with-python-client/', permanent: true },
      { source: '/docs/collaboration-with-javascript-client/', destination: '/docs/clone-a-project/', permanent: true },
      { source: '/docs/collaboration-with-python-client/', destination: '/docs/clone-a-project/', permanent: true },
      { source: '/docs/terminusdb-install-options/', destination: '/docs/install-terminusdb-as-a-docker-container/', permanent: true },
      { source: '/docs/terminusdb-query-cookbook/', destination: '/docs/how-to-query-with-woql/', permanent: true },
      { source: '/docs/woql/', destination: '/docs/woql-explanation/', permanent: true },
      // Phase 1: CRUD page unification — Python pages merged into unified pages
      { source: '/docs/add-documents-with-python-client/', destination: '/docs/add-a-document/', permanent: true },
      { source: '/docs/get-documents-with-python-client/', destination: '/docs/get-documents/', permanent: true },
      { source: '/docs/edit-documents-with-python-client/', destination: '/docs/edit-a-document/', permanent: true },
      { source: '/docs/delete-documents-with-python-client/', destination: '/docs/delete-a-document/', permanent: true },
      // Phase 2: Schema, WOQL, Create Database unification
      { source: '/docs/create-database-with-python-client/', destination: '/docs/create-a-database/', permanent: true },
      { source: '/docs/add-a-schema-with-the-python-client/', destination: '/docs/add-a-schema/', permanent: true },
      { source: '/docs/woql-query-with-python-client/', destination: '/docs/run-woql-query/', permanent: true },
      // Phase 3: Collaboration page unification
      { source: '/docs/clone-a-database-with-python/', destination: '/docs/clone-a-project/', permanent: true },
      { source: '/docs/reset-to-a-commit-with-python/', destination: '/docs/reset-a-project/', permanent: true },
      { source: '/docs/squash-a-project-with-python/', destination: '/docs/squash-projects/', permanent: true },
      { source: '/docs/branch-a-project/', destination: '/docs/branch-howto/', permanent: true },
      { source: '/docs/branch-a-project-with-the-python-client/', destination: '/docs/branch-howto/', permanent: true },
      // Phase 4: Install page unification — Python install merged into unified install page
      { source: '/docs/install-the-python-client/', destination: '/docs/install-terminusdb-js-client/', permanent: true },
      // Phase 4: Old connect slugs → current quickstart pages
      { source: '/docs/connect-to-a-database/', destination: '/docs/connect-with-the-javascript-client/', permanent: true },
      { source: '/docs/connect-to-a-database-with-python-client/', destination: '/docs/connect-with-python-client/', permanent: true },
      // Phase 5: Time-travel unification
      { source: '/docs/time-travel-to-previous-commits/', destination: '/docs/time-travel-howto/', permanent: true },
      { source: '/docs/time-travel-with-python/', destination: '/docs/time-travel-howto/', permanent: true },
      // Merged into the main quickstart
      { source: '/docs/get-started-with-terminusdb/', destination: '/docs/get-started/', permanent: true },
      // Brand rename: TerminusCMS → DFRNT Hub (slug cleanup)
      { source: '/docs/how-to-connect-terminuscms/', destination: '/docs/how-to-connect-terminusdb-cloud/', permanent: true },
      { source: '/docs/terminuscms-dashboard-reference/', destination: '/docs/terminusdb-cms-dashboard-reference/', permanent: true },
      { source: '/docs/terminuscms-data-types/', destination: '/docs/xsd-data-types/', permanent: true },
      { source: '/docs/clone-a-demo-terminuscms-project/', destination: '/docs/clone-a-demo-project/', permanent: true },
      { source: '/docs/create-a-project-with-terminuscms/', destination: '/docs/create-a-database/', permanent: true },
      { source: '/docs/create-a-team-with-terminuscms/', destination: '/docs/access-control/', permanent: true },
      { source: '/docs/get-your-api-key-from-terminuscms/', destination: '/docs/get-your-api-key/', permanent: true },
      { source: '/docs/invite-users-using-terminuscms/', destination: '/docs/access-control/', permanent: true },
      { source: '/docs/manage-projects-with-terminuscms/', destination: '/docs/legacy/', permanent: true },
      { source: '/docs/collaboration-with-terminuscms-dashboard/', destination: '/docs/use-the-collaboration-features/', permanent: true },
      // Retired TerminusCMS / TerminusX / DFRNT Hub pages: removed, redirected to a current page or /docs/legacy/
      { source: '/docs/terminusdb-data-types/', destination: '/docs/xsd-data-types/', permanent: true },
      { source: '/docs/create-a-project/', destination: '/docs/create-a-database/', permanent: true },
      { source: '/docs/create-a-team/', destination: '/docs/access-control/', permanent: true },
      { source: '/docs/invite-users/', destination: '/docs/access-control/', permanent: true },
      { source: '/docs/manage-projects/', destination: '/docs/legacy/', permanent: true },
      { source: '/docs/collaboration-with-dashboard/', destination: '/docs/use-the-collaboration-features/', permanent: true },
      { source: '/docs/curate-and-import-data/', destination: '/docs/legacy/', permanent: true },
      { source: '/docs/use-the-admin-ui-curate-and-import-data/', destination: '/docs/legacy/', permanent: true },
      { source: '/docs/ui-components/', destination: '/docs/document-ui-template/', permanent: true },
      { source: '/docs/usetdbdocuments/', destination: '/docs/document-ui-template/', permanent: true },
      { source: '/docs/usetdbgraphqlquery/', destination: '/docs/document-ui-template/', permanent: true },
      { source: '/docs/viewdocumentcomponent/', destination: '/docs/document-ui-template/', permanent: true },
      { source: '/docs/documentclassessummary/', destination: '/docs/document-ui-template/', permanent: true },
      { source: '/docs/choice-document/', destination: '/docs/legacy/', permanent: true },
      { source: '/docs/choice-subdocuments/', destination: '/docs/legacy/', permanent: true },
      // Brand rename: consolidated cloud landing (cloud.terminusdb.com points at /docs/cloud)
      { source: '/docs/terminusdb-cloud/', destination: '/docs/cloud/', permanent: true },
      { source: '/docs/what-is-dfrnt/', destination: '/docs/cloud/', permanent: true },
      // Brand rename: dfrnt-* slugs → terminusdb-*
      { source: '/docs/how-to-connect-dfrnt-hub/', destination: '/docs/how-to-connect-terminusdb-cloud/', permanent: true },
      { source: '/docs/dfrnt-dashboard-reference/', destination: '/docs/terminusdb-cms-dashboard-reference/', permanent: true },
      { source: '/docs/dfrnt-data-types/', destination: '/docs/xsd-data-types/', permanent: true },
      { source: '/docs/topics/dfrnt-cloud/', destination: '/docs/topics/terminusdb-cloud/', permanent: true },
      // Old and outside links that 404 (dead-end audit)
      { source: '/docs/product-tour/', destination: '/docs/at-a-glance/', permanent: true },
      { source: '/about/', destination: '/#community', permanent: true },
      // Old product-site URLs, still linked from Wikipedia and other sites
      { source: '/products/', destination: '/product/', permanent: true },
      { source: '/products/terminusdb/', destination: '/product/', permanent: true },
      { source: '/products/terminusx/', destination: '/product/', permanent: true },
      { source: '/products/schema-as-a-service/', destination: '/product/', permanent: true },
      { source: '/products/jsondiff/', destination: '/docs/json-diff-and-patch/', permanent: true },
      { source: '/why-terminus/', destination: '/product/', permanent: true },
      { source: '/aboutus/', destination: '/company/', permanent: true },
      { source: '/community/', destination: '/#community', permanent: true },
      { source: '/hub/', destination: '/docs/cloud/', permanent: true },
      { source: '/cloud/', destination: '/docs/cloud/', permanent: true },
      { source: '/faq/', destination: '/docs/start-here/', permanent: true },
      { source: '/llm.txt', destination: '/docs/llms.txt', permanent: true },
      { source: '/docs/install-terminusdb/', destination: '/docs/self-hosted-installation/', permanent: true },
      { source: '/docs/terminusdb-enterprise/', destination: '/docs/enterprise/', permanent: true },
      { source: '/docs/index/json-diff-and-patch/', destination: '/docs/json-diff-and-patch/', permanent: true },
      { source: '/docs/index/terminusx-db/how-to-guides/generate-document-user-interfaces/get-started-with-the-documents-user-interface/', destination: '/docs/document-ui-sdk/', permanent: true },
      { source: '/docs/terminusx/time-travel/', destination: '/docs/time-travel-howto/', permanent: true },
      { source: '/docs/time-travel-how-to/', destination: '/docs/time-travel-howto/', permanent: true },
      { source: '/docs/commit-history/', destination: '/docs/time-travel-howto/', permanent: true },
      { source: '/docs/how-to-use-the-history-api/', destination: '/docs/version-controlled-json/', permanent: true },
      { source: '/docs/branching-and-merging/', destination: '/docs/branch-howto/', permanent: true },
      { source: '/docs/how-to-merge-branches/', destination: '/docs/merge-howto/', permanent: true },
      { source: '/docs/terminusdb/security/', destination: '/docs/access-control/', permanent: true },
      { source: '/docs/graphql-query/', destination: '/docs/graphql-query-reference/', permanent: true },
      { source: '/docs/rest-api/', destination: '/docs/openapi/', permanent: true },
      { source: '/docs/technical-documentation-terminuscms-og.png', destination: 'https://assets.terminusdb.com/docs/technical-documentation-terminuscms-og.png', permanent: true },
      { source: '/the-semantic-data-practitioner/datalog-with-knowledge-graphs-as-data-products-in-terminusdb-3239c800bb98/', destination: '/docs/datalog-queries-between-data-products/', permanent: true },
      // Blog posts that are not published (or moved)
      { source: '/blog/2026-02-03-terminusdb-12.1-release/', destination: '/docs/releases/', permanent: true },
      { source: '/blog/2026-01-20-live-commit-streams/', destination: '/docs/graphql-subscriptions/', permanent: true },
      { source: '/blog/live-commit-streams/', destination: '/docs/graphql-subscriptions/', permanent: true },
      { source: '/blog/2023-05-19-writing-a-vector-database-in-rust/', destination: '/blog/vector-database-and-vector-embeddings/', permanent: true },
      { source: '/blog/succinct-data-structures-for-modern-databases/', destination: '/blog/2023-01-05-succinct-data-structures-for-modern-databases/', permanent: true },
      { source: '/blog/json-diff-and-patch-module/', destination: '/blog/2022-02-14-json-diff-and-patch/', permanent: true },
      { source: '/blog/graph-fundamentals-part-2-labeled-property-graphs/', destination: '/docs/graphs-explanation/', permanent: true },
      { source: '/blog/organisation-wide-knowledge-graph/', destination: '/docs/knowledge-graph-database/', permanent: true },
      { source: '/blog/2022-application-development-trends/', destination: '/blog/', permanent: true },
      // Dead old-site URLs still linked from blog posts (weekly link check)
      { source: '/blog/collaborative-research-database/', destination: '/blog/', permanent: true },
      { source: '/blog/critical-asset-management-system/', destination: '/blog/ui-sdk-workshop/', permanent: true },
      { source: '/blog/terminusdb-10-1-5-release/', destination: '/docs/releases/10-1-changelog/#v10-1-5', permanent: true },
      { source: '/blog/terminusdb-a-headless-cms/', destination: '/blog/content-revolution/', permanent: true },
      { source: '/blog/jointhe-data-centric-revolution/', destination: '/blog/', permanent: true },
      { source: '/blog/8-reasons-to-version-control-your-database/', destination: '/docs/graph-database-with-git-like-version-control/', permanent: true },
      { source: '/blog/git-for-data/', destination: '/docs/git-for-data-reference/', permanent: true },
      { source: '/blog/graph-database-fundamentals/', destination: '/docs/graphs-explanation/', permanent: true },
      { source: '/blog/what-is-a-data-product/', destination: '/docs/datalog-queries-between-data-products/', permanent: true },
      { source: '/blog/graph-fundamentals-part-1-rdf-db/', destination: '/docs/graphs-explanation/', permanent: true },
      { source: '/blog/graph-fundamentals-part-3-graph-schema-languages/', destination: '/blog/knowledge-graph-schema-design/', permanent: true },
      { source: '/blog/why-graph-will-win/', destination: '/docs/graphs-explanation/', permanent: true },
      { source: '/blog/the-power-of-web-object-query-language/', destination: '/docs/woql-explanation/', permanent: true },
      { source: '/blog/9-reasons-why-you-need-an-immutable-database/', destination: '/docs/immutability-explanation/', permanent: true },
      { source: '/blog/multi-model-database/', destination: '/docs/terminusdb-explanation/', permanent: true },
      { source: '/blog/terminusdb-joins-the-ai-infrastructure-alliance-as-a-founding-member/', destination: '/blog/', permanent: true },
      { source: '/blog/cams-ui-preview/', destination: '/docs/document-ui-sdk/', permanent: true },
      { source: '/vectorlink/semantic-search/', destination: '/docs/use-vectorlink/', permanent: true },
      { source: '/hub/download/', destination: '/docs/cloud/', permanent: true },
      // Old blog URLs for posts that are already here under a dated slug
      { source: '/blog/json-diff-and-patch-the-future/', destination: '/blog/2022-02-14-json-diff-and-patch/', permanent: true },
      { source: '/blog/many-worlds-a-philosophy-of-data-collaboration/', destination: '/blog/2022-02-14-many-worlds/', permanent: true },
      { source: '/blog/what-if-mongodb-and-neo4j-had-a-baby/', destination: '/blog/2022-02-14-mongo-neo4j-terminusx/', permanent: true },
      { source: '/blog/uri-generation/', destination: '/blog/2022-02-28-whats-in-a-name/', permanent: true },
      { source: '/blog/mergeable-records-a-data-modeling-approach/', destination: '/blog/2022-03-04-mergeable-records/', permanent: true },
      { source: '/blog/terminusdb-v10-1-0/', destination: '/blog/2022-06-14-terminusdb-10.1.0-the-mule/', permanent: true },
      { source: '/blog/the-mule-release/', destination: '/blog/2022-06-14-terminusdb-10.1.0-the-mule/', permanent: true },
      { source: '/blog/blank-nodes-in-rdf/', destination: '/blog/2022-06-24-blank-nodes-in-rdf/', permanent: true },
      { source: '/blog/terminusdb-internals/', destination: '/blog/2022-11-07-terminusdb-internals/', permanent: true },
      { source: '/blog/terminusdb-internals-2/', destination: '/blog/2022-11-14-terminusdb-internals-2/', permanent: true },
      { source: '/blog/terminusdb-internals-3/', destination: '/blog/2022-11-21-terminusdb-internals-3/', permanent: true },
      { source: '/blog/schema-migration/', destination: '/blog/2023-04-24-schema-migration/', permanent: true },
      { source: '/blog/archive/', destination: '/blog/', permanent: true },
      { source: '/blog/all-posts/', destination: '/blog/', permanent: true },
      { source: '/blog/category/:path*', destination: '/blog/', permanent: true },
      { source: '/blog/tag/:path*', destination: '/blog/', permanent: true },
      // Legacy top-level pages
      { source: '/terminuscms/', destination: '/docs/cloud/', permanent: true },
      // WordPress dated-path URLs for restored posts
      { source: '/blog/2020/09/20/hackathon-work-with-terminusdb-and-terminushub-to-built-a-versioned-controlled-knowledge-graph-of-all-of-human-history/', destination: '/blog/human-history-knowledge-graph/', permanent: true },
      { source: '/blog/2020/05/29/continuous-everything-as-code/', destination: '/blog/continuous-everything-as-code/', permanent: true },
      { source: '/blog/2021/03/15/terminusdb-closes-a-eur-3-6-million-seed-round/', destination: '/blog/terminusdb-closes-a-eur-3-6-million-seed-round/', permanent: true },
      { source: '/blog/2020/03/20/deploy-heroku/', destination: '/blog/', permanent: true },
      { source: '/blog/2019/06/11/prolog-meta-interpretation-for-syntax-checking/', destination: '/blog/prolog-meta-interpretation-for-syntax-checking/', permanent: true },
      // Old WordPress dated blog URLs (inbound 404s, Plausible 27 Sep-25 Dec 2026)
      { source: '/blog/2020/12/08/we-love-gplv3-but-are-switching-license-to-apache-2-0-terminusdb/', destination: '/blog/we-love-gplv3-but-are-switching-license-to-apache-2-0-terminusdb/', permanent: true },
      { source: '/blog/2019/08/21/terminusdb-whats-in-a-name/', destination: '/blog/2022-02-28-whats-in-a-name/', permanent: true },
      { source: '/blog/2020/09/24/graph-databases-terminusdb-vs-neo4j/', destination: '/docs/terminusdb-vs-neo4j/', permanent: true },
      { source: '/blog/2020/07/14/terminusDB-vs-mongoDB/', destination: '/docs/terminusdb-vs-mongodb/', permanent: true },
      { source: '/blog/2020/11/19/model-builder-and-data-modeling/', destination: '/docs/use-the-model-builder-ui/', permanent: true },
      { source: '/blog/2020/12/03/terminusdb-4-0-the-stars-end-release/', destination: '/docs/releases/1-to-4-changelog/#v4-0-0', permanent: true },
      { source: '/blog/2021/02/25/terminusdb-4-2-encyclopaedia-galactica-release/', destination: '/docs/releases/1-to-4-changelog/#v4-2-0', permanent: true },
      { source: '/blog/2020/03/02/why-graph-will-win/', destination: '/docs/graphs-explanation/', permanent: true },
      { source: '/blog/2020/09/01/my-first-terminusdb-3-0-graph-bike-share-data/', destination: '/docs/woql-tutorial/', permanent: true },
      { source: '/blog/2020/09/08/size-matters/', destination: '/blog/2023-01-05-succinct-data-structures-for-modern-databases/', permanent: true },
      { source: '/blog/2020/09/08/terminushub-distributed-revision-control-for-structured-data/', destination: '/docs/cloud/', permanent: true },
      { source: '/blog/2020/10/15/collaboration-for-structured-data/', destination: '/blog/distributed-database-with-collaboration-model/', permanent: true },
      { source: '/blog/2020/11/23/creating-a-database-with-csvs-using-terminusdb-console/', destination: '/docs/legacy/', permanent: true },
      { source: '/blog/2020/10/30/terminusdb-todomvc-feat-svelte/', destination: '/blog/', permanent: true },
      // Old blog tag and paging URLs
      { source: '/blog/blog/tag/:path*', destination: '/blog/', permanent: true },
      { source: '/blog/page/:path*', destination: '/blog/', permanent: true },
      // Old top-level marketing pages
      { source: '/careers/', destination: '/company/', permanent: true },
      { source: '/jobs/', destination: '/company/', permanent: true },
      { source: '/cms-for-compliance/', destination: '/use-cases/regulated-reference-data/', permanent: true },
      { source: '/cms-builder-for-consultants/', destination: '/product/', permanent: true },
      { source: '/drupal-alternative/', destination: '/product/', permanent: true },
      { source: '/compare/', destination: '/product/', permanent: true },
      { source: '/vectorlink/', destination: '/docs/use-vectorlink/', permanent: true },
      // Renamed docs pages that predated this redirects() list
      { source: '/docs/knowledge-graph-version-control/', destination: '/docs/knowledge-graph-database-version-control/', permanent: true },
      { source: '/docs/unification-of-variables-in-datalog/', destination: '/docs/what-is-unification/', permanent: true },
      { source: '/docs/data-types/', destination: '/docs/xsd-data-types/', permanent: true },
      { source: '/docs/datalog-explanation/', destination: '/docs/what-is-datalog/', permanent: true },
      // Temporary: pages removed from the nav. Remove each line when its page returns.
      { source: '/docs/terminusdb-mcp/', destination: '/docs/ai-agent-setup/', permanent: true },
      { source: '/docs/terminusdb-mcp-reference/', destination: '/docs/ai-agent-setup/', permanent: true },
      { source: '/docs/use-terminusdb-mcp/', destination: '/docs/ai-agent-setup/', permanent: true },
      { source: '/docs/document-type-inference/', destination: '/docs/document-types-comparison/', permanent: true },
      { source: '/docs/acid-verification-alice-jepsen/', destination: '/docs/acid-transactions-explanation/', permanent: true },
      { source: '/docs/bike-tutorial/', destination: '/docs/woql-tutorial/', permanent: true },
      { source: '/docs/xdd-datetimeinterval-time-tour/', destination: '/docs/datetime-interval-semantics/', permanent: true },
      { source: '/docs/migrate-from-mongodb/', destination: '/docs/terminusdb-vs-mongodb/', permanent: true },
      // Old community forum paths
      { source: '/c/:path*', destination: 'https://discord.gg/GZ5gaCmBHc', permanent: true },
      { source: '/t/:path*', destination: 'https://discord.gg/GZ5gaCmBHc', permanent: true },
      { source: '/u/:path*', destination: 'https://discord.gg/GZ5gaCmBHc', permanent: true },
    ]
  },
  webpack: (config, { webpack: wp, isServer }) => {
    if (!isServer) {
      // Next injects next/dist/build/polyfills/polyfill-module.js into the main
      // runtime chunk unconditionally — ~11.5KB of ||-guarded ES2019+ fallbacks
      // every modern browser already has. The browserslist config targets
      // Baseline browsers, so replace it with an empty module.
      config.plugins.push(
        new wp.NormalModuleReplacementPlugin(
          /build[\\/]polyfills[\\/]polyfill-module\.js$/,
          require.resolve('./scripts/empty-polyfill.js')
        )
      )
    }
    return config
  },
}

export default withCodeExamples(
  withFenceAnnotations(
    withMetadataEnhancer(
      withMarkdoc({ schemaPath: './src/markdoc' })(nextConfig),
    ),
  ),
)
