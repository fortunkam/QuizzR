---
title: Administrator browser tests
description: Run isolated Playwright tests for quiz creation.
---

These Chromium tests run the real hosted Blazor UI using an isolated, per-test in-memory interception of **all** `/questionset` requests. They exercise the frontend and its HTTP/JSON contract, not the ASP.NET controller or live Azure Blob persistence. No existing Azurite data is read, written or deleted; the mock also handles deletes if the UI requests one. Do not remove the interception or point these tests at an existing app/data store.

## Requirements and running

From the repository root, install the .NET 10 SDK (including the Blazor WebAssembly build workload if your SDK requires it), Node.js/npm and NuGet dependencies. The first restore and browser install require network access. Playwright blocks service workers so they cannot bypass request interception.

```sh
dotnet restore QuizExperiment.Admin/Server/QuizExperiment.Admin.Server.csproj
cd QuizExperiment.Admin.PlaywrightTests
npm ci
npx playwright install chromium
npm test
```

Playwright starts and stops its own Development server at `http://127.0.0.1:5187` with `--no-launch-profile`; that port must be free. It does not reuse an existing server. Its build uses the ignored `artifacts/` directory, separate from the normal development build. The current client provides a local-development identity only for a loopback Development host; a normal production/MSAL login is not tested. App Insights configuration is required by the client and is supplied by the existing client appsettings. All external browser requests, including telemetry, images and CDN assets, are blocked; visual fidelity is not tested. The intercepted API means neither Azurite nor Azure Storage configuration is needed for these tests; other application scenarios may require them.

Use `npm test -- --headed` to watch, or `npx playwright show-report` after configuring a report. Failure traces are retained under `test-results/`. Each test has a fresh browser context and fresh mock store.

Normally use Playwright's matching installed browser. For diagnostics only, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to an existing Chromium executable; compatibility with other versions is not guaranteed.

The current UI permits an empty quiz and its question validation checks question content rather than the quiz name. The “Needs attention” indicator can remain stale after selecting an answer until the editor rerenders (for example, on save). The tests capture these current behaviors rather than imposing new validation rules. Server errors during save and real storage, authentication, deployment, other browsers, and gameplay are outside this suite.
