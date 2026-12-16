---
tags:
  - explanation
  - documents
  - beginner
title: ACID Transactions Explained
nextjs:
  metadata:
    title: "ACID Transactions Explained: Atomicity, Consistency, Isolation, Durability"
    description: "What are ACID transactions? Learn what atomicity, consistency, isolation and durability mean, with simple examples, and why ACID matters in a graph database."
    keywords: ACID transactions, what is ACID, ACID transaction, atomicity, consistency, isolation, durability, graph database, atomic commits
    alternates:
      canonical: https://terminusdb.com/docs/acid-transactions-explanation
    openGraph:
      images: https://terminusdb.com/images/og-terminusdb-docs.jpg
---

ACID transactions are database transactions that have four properties: [Atomicity](#atomicity), [Consistency](#consistency), [Isolation](#isolation) and [Durability](#durability). Together, these properties make sure that a change is saved completely or not at all, that data follows its rules, that users do not see each other's half-done work, and that saved data stays saved.

Many applications need these properties. This page explains each property with a short example. It then looks at why ACID matters in a graph database.

## Atomicity

Atomicity is an all-or-nothing approach to database transactions. If a transaction starts but does not complete, then all changes made by that transaction are undone. Any affected data stays unchanged. The database returns to the state it was in before the transaction started. This way, the database is not left in an inconsistent or partially changed state.

**Example:** You move 100 from account A to account B. The transaction takes 100 from A and adds 100 to B. If the second step fails, the first step is undone too. The money does not disappear.

## Consistency

Consistency means that a transaction takes the database from one valid state to another valid state. The data must follow the rules that the database defines, such as a schema or constraints. If a transaction breaks a rule, the database does not complete it. Consistency can have multiple forms and can be interpreted in different ways.

**Example:** A schema says that every product must have a price. A transaction tries to add a product without a price. The database rejects the transaction, so no product without a price is stored.

## Isolation

The isolation property gives a user the impression of being the sole user of a database. Transactions that run at the same time do not see each other's unfinished changes, and they do not conflict in unexpected ways.

**Example:** One user updates a customer record. At the same time, another user reads the same record. The reader sees the record either before or after the update, but never a half-updated version.

## Durability

Durability means that when a transaction is complete, its changes stay saved. A crash, a power cut or a restart after the commit does not remove them.

**Example:** You save an order and the database confirms the commit. One second later, the server loses power. When the server starts again, the order is still there.

## ACID in a graph database

In a graph database, one change often touches many things at once. For example, adding a person can mean adding one node, several properties and many edges to other nodes. If only part of that change is saved, the graph can have edges that point to nothing, or nodes that are missing links they should have.

ACID helps here:

- **Atomicity** makes sure that all the nodes and edges of one change are saved together, or none of them are.
- **Consistency** makes sure that the linked data still follows the schema after the change.
- **Isolation** makes sure that a reader who walks across many linked nodes sees one stable version of the graph, not a mix of old and new data.
- **Durability** makes sure that a saved change to the graph stays saved.

These points matter more as more users, applications or agents write to the same graph at the same time.

## How TerminusDB handles ACID

TerminusDB is an immutable database. Every write is an atomic commit, and it combines atomicity with [immutability](/docs/immutability-explanation/). Where a schema exists, a transaction will not complete unless all schema conditions are satisfied. When rebasing, transactions that complete under certain read-conditions can be replayed by reordering their commits; schema consistency is maintained, but not under all conditions.

Each read query exists at a given layer, so each user gets an isolated snapshot of the database. Write transactions use optimistic concurrency, and transactions that fail mid-run are restarted. Data is stored in append-only layers, so a failed transaction does not corrupt data, and previous layers remain unchanged and recoverable. Backups only need a copy of storage to get a safely recoverable state.

For a hands-on walkthrough, see the [graph database with ACID transactions](/docs/open-source-graph-database-with-acid-transactions/) page.

## Further Reading

[**Documents in a knowledge graph and how to use them**](/docs/documents-explanation/).
