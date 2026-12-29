---
tags:
  - tutorial
  - version-control
  - curl
title: Branch, Diff and Merge Tutorial
techArticle: true
nextjs:
  metadata:
    title: Branch, Diff and Merge Tutorial — TerminusDB HTTP API
    description: A 10-step curl tutorial. Create a small graph, change a fact on a branch, diff the two versions, merge into main, and read the graph at an old commit.
    keywords: branch diff merge tutorial, curl tutorial, terminusdb http api tutorial, branch and merge example, read old commit
    openGraph:
      images: https://assets.terminusdb.com/docs/terminusdb-knowledge-graph-database-og.png
    alternates:
      canonical: https://terminusdb.com/docs/branch-diff-merge-tutorial/
media: []
---

In this tutorial you create a tiny graph in TerminusDB, change a fact on a branch, diff the two versions, merge the branch into `main`, and then read the graph as it was before the change. Each step is one `curl` call.

To learn the ideas behind it first, read [knowledge graph versioning](/docs/knowledge-graph-versioning/). For the full feature list, read [version control for a knowledge graph](/docs/knowledge-graph-database-version-control/).

## Before you start

This tutorial uses the HTTP API on a local TerminusDB at `localhost:6363` with the default `admin:root` login. It is a tiny graph: one person who works for one organization.

## Branch, diff and merge, step by step

### 1. Create the database {% step %}
Create the database first. Each write is a commit.

{% http-example method="POST" path="/api/db/admin/MyDatabase" %}
{"label": "MyDatabase", "comment": "Knowledge graph versioning demo"}
{% http-expected %}
{"@type":"api:DbCreateResponse","api:status":"api:success"}
{% /http-expected %}
{% /http-example %}

### 2. Add the schema {% step %}

The schema has two linked classes: `Organization` and `Person`. A person works for an organization.

{% http-example method="POST" path="/api/document/admin/MyDatabase?graph_type=schema&author=alice@example.com&message=Add+schema" %}
[{"@type": "Class", "@id": "Organization", "name": "xsd:string"},
 {"@type": "Class", "@id": "Person", "name": "xsd:string", "role": "xsd:string", "worksFor": "Organization"}]
{% http-expected %}
["Organization", "Person"]
{% /http-expected %}
{% /http-example %}

### 3. Add the first facts {% step %}

One organization, Acme, and one person, Alice, who works there as an engineer.

{% http-example method="POST" path="/api/document/admin/MyDatabase?author=alice@example.com&message=Add+first+facts" %}
[{"@id": "Organization/acme", "@type": "Organization", "name": "Acme"},
 {"@id": "Person/alice", "@type": "Person", "name": "Alice", "role": "Engineer", "worksFor": "Organization/acme"}]
{% http-expected %}
["Organization/acme", "Person/alice"]
{% /http-expected %}
{% /http-example %}

### 4. Make a branch {% step %}
The branch starts with the same data as `main`. It shares history with `main`, so the data is not copied.

{% http-example method="POST" path="/api/branch/admin/MyDatabase/local/branch/update" %}
{"origin": "admin/MyDatabase/local/branch/main"}
{% http-expected %}
{"@type":"api:BranchResponse","api:status":"api:success"}
{% /http-expected %}
{% /http-example %}

### 5. Change a fact on the branch {% step %}
Alice gets a new role. Only the `update` branch changes. `main` still says "Engineer".

{% http-example method="PUT" path="/api/document/admin/MyDatabase/local/branch/update?author=alice@example.com&message=New+role+for+Alice" %}
{"@id": "Person/alice", "@type": "Person", "name": "Alice", "role": "CTO", "worksFor": "Organization/acme"}
{% http-expected %}
["Person/alice"]
{% /http-expected %}
{% /http-example %}

### 6. Diff the two versions {% step %}
The diff shows the one field that changed, with its old and new value.

{% http-example method="POST" path="/api/diff/admin/MyDatabase" %}
{"before_data_version": "main", "after_data_version": "update"}
{% http-expected %}
[{"@id":"Person/alice","role":{"@after":"CTO","@before":"Engineer","@op":"SwapValue"}}]
{% /http-expected %}
{% /http-example %}

### 7. Merge into main {% step %}
Merge the branch into `main`. Here `main` has not changed since the branch was made, so `main` is the right merge base. If both branches had changed the same field, the merge would return HTTP 409 with a conflict report.

{% http-example method="POST" path="/api/apply/admin/MyDatabase/local/branch/main" %}
{"before_commit": "main", "after_commit": "update", "commit_info": {"author": "alice@example.com", "message": "Merge update into main"}}
{% http-expected %}
{"@type":"api:ApplyResponse","api:status":"api:success"}
{% /http-expected %}
{% /http-example %}

### 8. Find the old commit {% step %}

`main` now says "CTO". The old version is still there. The commit log lists each commit with an `identifier`, an author and a message, newest first. This query uses `start=1` to skip the merge commit, so it returns the "Add first facts" commit:

```bash publishes="kg_commit" publishColumn="identifier" publishLabel="message"
curl -u admin:root "http://localhost:6363/api/log/admin/MyDatabase/local/branch/main?start=1&count=1"
```

{% http-expected %}
[{"@type":"Commit","author":"alice@example.com","identifier":"b7e3d9f1a2c4567890abcdef1234567890abcd34","message":"Add first facts","timestamp":1720000000.0}]
{% /http-expected %}

### 9. Read the graph at the old commit {% step %}

To read the graph as it was before the change, put a commit `identifier` in the path in place of `branch/main`. Run the query above and the `identifier` is filled in for you:

```bash slot="kg_commit" placeholder="<identifier>"
curl -u admin:root \
  "http://localhost:6363/api/document/admin/MyDatabase/local/commit/<identifier>?id=Person/alice"
```

{% http-expected %}
{"@id":"Person/alice","@type":"Person","name":"Alice","role":"Engineer","worksFor":"Organization/acme"}
{% /http-expected %}

This is a normal read. TerminusDB does not rebuild the past from a log. See [time travel queries](/docs/graph-database-with-time-travel-queries/) for more.

### 10. Clean up {% step %}

When you are done, delete the demo database:

{% http-example method="DELETE" path="/api/db/admin/MyDatabase" /%}
{% http-expected %}
{"@type":"api:DbDeleteResponse","api:status":"api:success"}
{% /http-expected %}

The [time travel how-to](/docs/time-travel-howto/) and the [merge how-to](/docs/merge-howto/) show the same ideas with the TypeScript and Python clients.

## Next steps

- [Knowledge Graph Versioning](/docs/knowledge-graph-versioning/) — four ways to version a graph, and the snapshot vs delta trade-off
- [Knowledge Graph Diff](/docs/knowledge-graph-diff/) — compare two versions of a graph, and apply the change as a patch
- [Version Control for a Knowledge Graph](/docs/knowledge-graph-database-version-control/) — clone, commits, branch, merge, diff, push, pull and time travel
