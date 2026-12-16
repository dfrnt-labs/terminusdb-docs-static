---
tags:
  - explanation
  - dashboard
  - terminusdb-cloud
title: TerminusDB Built-in Dashboard
nextjs:
  metadata:
    title: TerminusDB Built-in Dashboard (12.1) — Admin Console, Data and Modeller
    description: TerminusDB 12.1 ships a built-in dashboard again, on by default. Open /dashboard, the Admin Console at /app/admin, and data tools and the modeller at /app/data.
    keywords: terminusdb dashboard, terminusdb built-in dashboard, terminusdb admin console, terminusdb data modeller, terminusdb 12.1 dashboard
    openGraph:
      images: https://terminusdb.com/images/og-terminusdb-docs.jpg
    alternates:
      canonical: https://terminusdb.com/docs/dashboard/
media: []
---

The built-in dashboard is back in **TerminusDB 12.1**. It ships with the server and it is **on by default**. You do not need to set an environment variable or mount any files.

{% callout type="note" title="Release history" %}
TerminusDB 11.2 removed the built-in dashboard. From 11.2 to 12.0 you had to mount it by hand (see **Older versions** below). TerminusDB 12.1 includes it again.
{% /callout %}

## What is in the 12.1 dashboard

| Path | What it does |
|------|--------------|
| `/dashboard` | The new dashboard, the start point for the web interface |
| `/app/admin` | The [Admin Console](/docs/admin-console/): teams, users, grants, data products and branches |
| `/app/data` | Indexing, data processing, and the complete data modeller |

The data modeller in `/app/data` replaces DFRNT Studio (`studio.dfrnt.com`). It now ships with the server.

## Open the dashboard

1. Start TerminusDB 12.1. See [Install TerminusDB as a Docker container](/docs/install-terminusdb-as-a-docker-container/).
2. Open `http://localhost:6363/dashboard` in your browser.
3. To manage users and access, open `http://localhost:6363/app/admin`.
4. To work with indexing, data processing or the data model, open `http://localhost:6363/app/data`.

Change `localhost:6363` if your server runs on a different host or port.

## Add your own app as a plugin

New in 12.1: you can add your own static app to the dashboard as a plugin. This lets you put a custom interface for your team next to the built-in tools, served by the same TerminusDB server.

---

## Older versions (11.2–12.0)

TerminusDB 11.2 to 12.0 do not include the dashboard. If you must stay on one of these versions, you can mount the last legacy dashboard release (v6.0.10) by hand. This legacy component is no longer maintained. We recommend that you upgrade to 12.1 instead.

1. Download and extract the release:

   ```bash
   curl -L https://github.com/terminusdb/terminusdb-dashboard/releases/download/v6.0.10/release.tar.gz -o dashboard.tar.gz
   mkdir -p dashboard
   tar -xzf dashboard.tar.gz -C dashboard
   ```

2. Mount the directory to `/app/terminusdb/dashboard` and set `TERMINUSDB_DASHBOARD_ENABLED=true`. Without this variable, the server does not serve the dashboard.

   ```bash
   docker run -it \
     --name terminusdb \
     -p 6363:6363 \
     -v "$(pwd)/dashboard":/app/terminusdb/dashboard \
     -e TERMINUSDB_DASHBOARD_ENABLED=true \
     terminusdb/terminusdb-server:v12
   ```

3. Open `http://localhost:6363/dashboard`.

If the page does not load, check that the `dashboard` directory contains `index.html` and an `assets` directory, and that the container can read it.

## Related pages

- [Admin Console](/docs/admin-console/)
- [JavaScript Client](/docs/use-the-javascript-client/)
- [Python Client](/docs/use-the-python-client/)
- [TerminusDB CLI Reference](/docs/terminusdb-cli-commands/)
- [12.1 changelog](/docs/releases/12-1-changelog/)
