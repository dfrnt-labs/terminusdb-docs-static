---
tags:
  - how-to
  - vectorlink
  - terminusdb-cloud
title: Set up VectorLink
nextjs:
  metadata:
    title: Set up VectorLink
    description: Set up VectorLink in TerminusDB 12.1 with one environment variable and an embedding model, or add an OpenAI key for the legacy cloud VectorLink.
    keywords: terminusdb, set up vectorlink, vector
    openGraph:
      images: https://assets.terminusdb.com/docs/vectorlink-semantic-cms.png
    alternates:
      canonical: https://terminusdb.com/docs/set-up-vectorlink/
media:
  - alt: Add your OpenAI key in the relevant section within your profile
    caption: ""
    media_type: Image
    title: Add your OpenAI key in the relevant section within your profile
    value: https://assets.terminusdb.com/docs/vectorlink-openai-key.png
---

{% callout type="note" %}
**Prerequisites**
- TerminusDB running locally — see [Docker setup](/docs/get-started/) for instructions
- An embedding endpoint: a local Ollama with `multilingual-e5-base` (default), or an OpenAI API key
{% /callout %}

{% callout type="note" %}
**What you'll achieve**
By the end of this guide, you will have VectorLink configured for vector similarity search on your TerminusDB data.
{% /callout %}

VectorLink is a semantic indexer for TerminusDB. It is a vector database that uses OpenAI, vector embeddings and GraphQL to provide AI-assisted semantic search, similar search, clustering and entity resolution.

## Set up VectorLink in TerminusDB 12.1

In TerminusDB 12.1 (release candidate), VectorLink runs inside the server. There is no separate service to deploy.

1. Start TerminusDB with the VectorLink backend:

   ```bash
   export TERMINUSDB_INDEXER_BACKEND=vectorlink
   ./terminusdb serve
   ```

   The `docker-compose.yml` in the [vectorsearch folder](https://github.com/terminusdb/terminusdb/tree/main/vectorsearch) sets this for you.
2. Make an embedding endpoint available. By default the engine calls `http://localhost:11434` (a local Ollama) with the model `multilingual-e5-base`. To use OpenAI, set `VECTORLINK_EMBED_PROVIDER=openai`, `VECTORLINK_EMBED_URL=https://api.openai.com`, `VECTORLINK_MODEL=text-embedding-3-small`, `VECTORLINK_DIM=1536` and `VECTORLINK_EMBED_API_KEY`.
3. Check the startup log for `[vectorlink] embedded engine initialized`.

All variables are in the [Embedded VectorLink Engine](/docs/versioned-search-embedded/#configuration-reference) reference. Next, mark what to embed and search: see [How to Use VectorLink](/docs/use-vectorlink/).

## Set OpenAI API Key (legacy cloud VectorLink)

This section is for the original VectorLink in TerminusDB Cloud. There, the OpenAI key applies to the team and all data products within that team.

To set your OpenAI Key -

1.  Log in to the user interface dashboard — TerminusDB Cloud
2.  Select a Team
3.  Select your Profile by clicking on ▼ at the top-right corner of the screen.
4.  Paste your OpenAI API key and press save.
5.  Check that the checkbox is ticked to ensure the automatic document indexing will run after every change request approval process

![Add your OpenAI key in the relevant section within your profile](https://assets.terminusdb.com/docs/vectorlink-openai-key.png)