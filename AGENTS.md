---
description: Guidance for AI agents working on QuizzR
---

# QuizzR agent guidance

Read [repository development guidance](.github/copilot-instructions.md) before making changes. It contains the build and test commands, architecture, and compatibility requirements for quiz data and SignalR.

The Blazor client and ASP.NET Core server share contracts in `QuizExperiment.Models`. Check both ends of a change to quiz messages or serialization, and preserve compatibility with existing quiz JSON.

The presenter owns game state and scoring; the hub relays events. Administration currently relies on client-side authentication, so do not treat user-supplied IDs as authenticated server identities.

## Specialists

Consult the relevant specialist definition when it helps with the task:

* [Blazor UI Specialist](.github/agents/blazor-ui.agent.md): pages, components, and player or presenter interactions
* [C# Backend Specialist](.github/agents/csharp-backend.agent.md): controllers, SignalR, services, and shared models
* [Documentation Specialist](.github/agents/documentation.agent.md): setup, usage, deployment, and development documentation
* [Testing Specialist](.github/agents/testing.agent.md): tests and coverage for quiz behavior
* [Security Specialist](.github/agents/security.agent.md): application and deployment security
* [DevOps Specialist](.github/agents/devops.agent.md): workflows and Azure infrastructure
* [UX Designer](.github/agents/ux-designer.agent.md): player, presenter, and administrator journeys

## Planning

For changes affecting multiple components:

1. Create an implementation plan.
2. Define measurable acceptance criteria.
3. Identify dependencies between tasks.
4. Identify tasks that can be executed in parallel.
5. Record the plan under docs/plans/.

## Completion

A task is complete only when:

* Acceptance criteria are satisfied.
* Relevant tests pass.
* Documentation is updated.
* Remaining risks are documented.
* Verification evidence is provided.

## Agent collaboration

* Read the active implementation plan.
* Respect assigned file ownership.
* Do not overwrite another agent's changes.
* Record unresolved issues and assumptions.
* Use separate Git worktrees for independent implementations.

## Deployment

See [deployment guidance](deploy.md) for Azure configuration and App Service startup requirements.
