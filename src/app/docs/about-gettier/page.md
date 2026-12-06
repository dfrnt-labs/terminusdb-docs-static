---
tags:
  - explanation
  - beginner
title: Who maintains TerminusDB
nextjs:
  metadata:
    title: "Who Maintains TerminusDB? Gettier and the Core Maintainers"
    keywords: terminusdb maintainers, is terminusdb maintained, terminusdb gettier, terminusdb open source, terminusdb releases
    description: TerminusDB is actively maintained by Gettier and the core maintainers. See recent releases, the open-source license, and how Gettier uses TerminusDB for financial reporting.
    openGraph:
      images: https://assets.terminusdb.com/docs/technical-documentation-terminuscms-og.png
    alternates:
      canonical: https://terminusdb.com/docs/about-gettier/
media: []
---

TerminusDB is actively maintained and in [excellent health](https://insights.linuxfoundation.org/project/terminusdb-terminusdb) according to the Linux Foundation's Open Source Health Check. [Gettier](https://gettier.ai) acquired all relevant assets in TerminusDB as of October 2026 and is the active maintainer since 2025.

The new maintainers contributed significant stability and reliability to the project, and have done so since 2025 with a focus on enterprise reliability and security.

We ship regular releases of both the open-source community version and the enterprise version that provides additional enterprise features, performance improvements, and enterprise-grade security features to support our enterprise customers in regulated industries.

## Recent releases

Here is what shipped most recently, with the 12.1 version to be released soon. The 12.1 release candidates come first, then the stable 12.0 series:

- [12.1.0-rc6](/docs/releases/12-1-changelog/#v12-1-0-rc6) (December 2026) — explicit rebase conflict resolution, content-addressed JSON improvements, vectorlink hardening, and faster large document streams.
- [12.1.0-rc5](/docs/releases/12-1-changelog/#v12-1-0-rc5) (November 2026) — List and Array collections across rebase and squash merges, plus indexer and loader liveness fixes.
- [12.1.0-rc4](/docs/releases/12-1-changelog/#v12-1-0-rc4) (November 2026) — merge provenance, branch origins, and squash-apply conflict hardening.
- [12.1.0-rc3](/docs/releases/12-1-changelog/#v12-1-0-rc3) (November 2026) — atomic commit application, verbatim raw JSON reads, embedded vectorlink startup, and major parallel-write speedups.
- [12.1.0-rc2](/docs/releases/12-1-changelog/#v12-1-0-rc2) (November 2026) — indexed counting, search capabilities, migrations, intervals, and JSON document collections.
- [12.1.0-rc1](/docs/releases/12-1-changelog/#v12-1-0-rc1) (October 2026) — hybrid full-text and vector search, GraphQL subscriptions, the Rust web-server foundation, and the local MCP server.
- [12.0.9](/docs/releases/12-0-9-security-fixes-raw-json-patch/) (October 2026) — security fixes and a patch for raw JSON documents.
- [12.0.8](/docs/releases/12-0-8-uuid-v7-faster-json-loading/) (October 2026) — UUID v7 keys and faster raw JSON loading.
- [12.0.7](/docs/releases/12-0-7-insert-delete-patches-folded-diffs/) (August 2026) — resolve merge conflicts with insert and delete patches.
- [12.0.6](/docs/releases/12-0-6-shared-documents-cascade-delete/) (June 2026) — shared documents and Handlebars text rendering.
- [12.0.5](/docs/releases/12-0-5-streaming-history-diffs/) (March 2026) — streaming history with diffs.
- [12.0.4](/docs/releases/12-0-4-range-queries-time-intervals/) (February 2026) — fast range queries and interval algebra.
- [12.0.1](/docs/releases/12-0-1-graphql-count-woql-set-operators/) (December 2025) — GraphQL `_count` and WOQL set operators.
- [12.0.0](/docs/releases/12-0-0-precise-numbers-free-form-json/) (December 2025) — precise numbers and free-form JSON documents.

The full lists are in the [12.1 changelog](/docs/releases/12-1-changelog/) and [12.0 changelog](/docs/releases/12-0-changelog/). You can follow the code on [TerminusDB on GitHub](https://github.com/terminusdb/terminusdb).

## Open source stays open source

TerminusDB is open source under the Apache 2.0 license. The community version keeps getting releases and security patches. You can run it yourself for free with [Docker](/docs/install-terminusdb-as-a-docker-container/).

For production, managed hosting and TerminusDB Enterprise, they are available through [TerminusDB Cloud](/docs/cloud/) and on [Azure](/docs/deploy-on-azure/).

## How Gettier uses TerminusDB

Gettier builds a business data modelling and reporting platform for finance, operations and other teams that need accurate data from record to report. Where numbers matter, and where they need to be traceable back to its source. The scalable enterprise version of TerminusDB is the foundation for our platform.

Financial reporting needs the same things TerminusDB is built for:

- **Every change is tracked.** You can see who changed a value, when, and in which commit. And collaborate using branches and pull requests.
- **Data is checked before it counts.** The business model (schema) checks every document before it is committed.
- **History is kept.** You can go back to any earlier commit or point in time and compare your position of the enterprise with today.

Learn more about [Gettier](https://gettier.ai) and try today.

## Next steps

- New to TerminusDB? Start with [What is TerminusDB?](/docs/terminusdb-explanation/) and the [Quickstart](/docs/get-started/).
- Want to talk about your use case, enterprise support, or managed hosting? {% cta-link href="/contact/" event="about_contact" %}Talk to us{% /cta-link %}.
