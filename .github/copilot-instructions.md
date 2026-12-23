---
description: Repository-specific guidance for working on QuizzR
---

# QuizzR development

## Build and test

Run commands from the repository root with the .NET 10 SDK:

```bash
dotnet restore
dotnet build --no-restore
dotnet test --no-build
```

Run one xUnit test by its fully qualified name:

```bash
dotnet test QuizExperiment.Models.Test/QuizExperiment.Models.Test.csproj --filter 'FullyQualifiedName=QuizExperiment.Models.Test.JsonSerializationTests.DeserializeAndReserialize_V1Schema_PrintsOutput'
```

The application workflows publish the hosted server with:

```bash
dotnet publish QuizExperiment.Admin/Server/QuizExperiment.Admin.Server.csproj -c Release -o website
```

## Architecture

* `QuizExperiment.Admin/Client` is the hosted Blazor WebAssembly application, with player, presenter, and quiz-management flows. `QuizExperiment.Admin/Server` hosts the application and its API.
* Clients communicate over `/quizhub`. The presenter manages game state and scoring; the SignalR hub relays quiz events. Hub method and event names are strings, so update both ends when changing the contract.
* `QuizExperiment.Models` contains shared quiz and client contracts. The server's question-set service persists quiz JSON in Azure Blob Storage.
* Development uses local SignalR; non-development environments use Azure SignalR. Blob storage still needs configuration in development. The client also requires `AppInsightsConnectionString`.
* Administration uses client-side MSAL authentication. The question-set controller does not currently enforce server-side authorization, so do not assume its user-supplied IDs are authenticated identities.
* `Env` contains Azure Bicep infrastructure and `.github/workflows` contains application and infrastructure deployments. See `deploy.md` for deployment setup and troubleshooting.

## Repository conventions

* Preserve compatibility with stored quiz JSON when changing question types. The discriminator is `questionType`; update relevant derived-type registrations and custom converters together, including the legacy multiple-choice fallback. MVC, SignalR, and blob storage configure serialization separately; check each affected path and the serialization fixtures in `QuizExperiment.Models.Test`.
* The existing client-answer JSON discriminator is spelled `anwserType`. Treat that spelling as part of the serialized contract.
* The hosted Blazor publish includes both client and server output. App Service must start `QuizExperiment.Admin.Server.dll`; keep the Bicep configuration and application workflows aligned when changing deployment behavior.
