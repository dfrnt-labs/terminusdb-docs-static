---
tags:
  - how-to
  - vectorlink
title: How to Use VectorLink
nextjs:
  metadata:
    title: How to Use VectorLink — semantic search in TerminusDB
    description: Use VectorLink in TerminusDB 12.1 in four steps — turn on the backend, pick an embedding model, mark what to embed, and search.
    keywords: terminusdb, use vectorlink, vectorlink, semantic search, vector search
    openGraph:
      images: https://assets.terminusdb.com/docs/vectorlink-semantic-cms.png
    alternates:
      canonical: https://terminusdb.com/docs/use-vectorlink/
media: []
---

{% callout type="note" title="Release Candidate — TerminusDB 12.1" %}
The steps below use the VectorLink engine in the upcoming TerminusDB 12.1 release. Details may change before the final release.
{% /callout %}

VectorLink is the semantic search engine in TerminusDB. It indexes your documents per commit, so you can search by meaning on any branch or commit. For the full picture, see [Versioned Search](/docs/versioned-search/).

## Use VectorLink in four steps

1. **Turn on the backend.** Start TerminusDB with `TERMINUSDB_INDEXER_BACKEND=vectorlink`. The default is `none`, which indexes nothing. The `docker-compose.yml` in the [vectorsearch folder](https://github.com/terminusdb/terminusdb/tree/main/vectorsearch) sets this for you. See [Set up VectorLink](/docs/set-up-vectorlink/).
2. **Pick an embedding model.** By default the engine calls an OpenAI-compatible endpoint at `http://localhost:11434`, so a local Ollama with `multilingual-e5-base` works offline. You can point it at OpenAI instead. See [Embedded VectorLink Engine](/docs/versioned-search-embedded/).
3. **Mark what to embed.** Add `store_indices` to the schema `@context`, and give each class an `@metadata.embedding` block with a GraphQL `query` and a Handlebars `template`. See [How automatic indexing works](/docs/versioned-search-automatic-indexing/) and the [Embeddings Field Guide](/docs/versioned-search-embeddings/).
4. **Search.** After each commit is indexed, search it in hybrid (default), vector or full-text (`fts`) mode. See [Searching with Versioned Search](/docs/versioned-search-querying/).

New to it? The [Versioned Search Quickstart](/docs/versioned-search-quickstart/) runs the whole flow in about five minutes.

## Legacy VectorLink guides

These guides cover the original VectorLink indexer with an OpenAI key in TerminusDB Cloud:

* [Add OpenAI Key](/docs/set-up-vectorlink/)
* [Configure Vector Embeddings](/docs/openai-handlebars-config/)
* [Index Your Data](/docs/index-your-data/)
