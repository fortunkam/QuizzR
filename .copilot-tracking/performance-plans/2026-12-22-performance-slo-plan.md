---
title: QuizzR performance and reliability plan
description: Proposed load model and verification for ten simultaneous 100-player quizzes.
---

## Scope and evidence

The requested peak is 10 concurrent quiz sessions with 100 players and one presenter in each, or 1,010 simultaneous client connections before monitoring, reconnect overlap, or other users. Each quiz should support answers of at least 250 characters without introducing a new length cap.

The checked-in [infrastructure](../../Env/main.bicep) configures Azure SignalR Standard S1 with capacity 1. Microsoft's [performance guide](https://learn.microsoft.com/en-us/azure/azure-signalr/signalr-concept-performance) lists 1,000 connections for unit 1 and 2,000 for unit 2. Two units are therefore the minimum starting point for the stated client connection count, not a proven throughput or production capacity recommendation. Verify the deployed configuration, current service limits, headroom, costs, and measured throughput before choosing a final capacity.

The [hub](../../QuizExperiment.Admin/Server/Hubs/QuizHub.cs) broadcasts each submitted answer to the whole quiz group. With 100 players and one presenter, one answer per player means approximately 10,100 group-recipient deliveries per session, or 101,000 across 10 sessions per question, excluding joins, questions, results, protocol traffic, and retries. This is a delivery estimate, not a billable-message or throughput measurement. The [presenter](../../QuizExperiment.Admin/Client/Shared/Present/RootComponent.razor) maintains game state and sends individual results sequentially. Measure these paths before selecting changes.

## Proposed SLOs

All targets and windows below are **assumptions for review**, not existing commitments or measured performance. Each percentage includes failed and timed-out operations in the denominator; do not calculate latency only for completed operations and hide failures. Measure end-to-end durations with a consistent clock or correlation strategy.

| SLI and journey | Proposed target | Window and error budget | Measurement |
|-----------------|-----------------|-------------------------|-------------|
| Successful joins | At least 99% of attempted valid joins complete within 5 seconds | Rolling 28 days; at most 1% unsuccessful or slower joins | Client attempt to confirmed presenter registration, including timeouts |
| Question delivery | At least 99% of intended player deliveries appear within 2 seconds | Rolling 28 days; at most 1% missing or slower deliveries | Presenter send to player display, correlated per question and recipient |
| Answer processing | At least 99% of valid, on-time answer submissions are recorded by the presenter within 2 seconds | Rolling 28 days; at most 1% missing or slower answers | Client submission to presenter recording, correlated without exposing answer text |
| Result delivery | At least 99% of intended player results appear within 5 seconds after question close | Rolling 28 days; at most 1% missing or slower results | Presenter close to player result display, including players who did not answer |

During controlled tests, additionally require all expected players to receive the correct question and result and require no lost, duplicated, cross-session, or incorrectly scored answers. Treat any discrepancy as a failure even if aggregate latency thresholds pass.

## Load model

Use production-like deployed infrastructure and representative browser clients. Numbers and durations below are test assumptions, not evidence of capacity. Record quiz payload sizes, 250-character options, network conditions, timing, transport, and deployment settings.

| Profile | Concurrent sessions and players | Duration | Purpose |
|---------|---------------------------------|----------|---------|
| Baseline | One session, 10 players | 10 minutes | Establish functional and latency baseline |
| Peak | Ten sessions, 100 players each, plus ten presenters | 30 minutes | Run overlapping joins, questions, answers, and results |
| Spike | Ten sessions reach 100 players each in 60 seconds; synchronize answer bursts | 10 minutes | Exercise connection and message surges |
| Soak | Ten sessions, 100 players each, cycling representative questions | 2 hours | Detect gradual resource growth and degradation |

Include a separate reconnect and session-isolation scenario. Test WebSockets and any supported fallback transport separately. Keep the load generators off the application host and confirm they can sustain the workload.

## Test matrix

| Test | Profile | Journeys and conditions | Pass threshold | Environment |
|------|---------|-------------------------|----------------|-------------|
| Baseline game | Baseline | Join, answer all supported question types, receive feedback and final position | All correctness checks pass; proposed SLOs met | Production-like staging |
| Full concurrent games | Peak | Ten simultaneous 100-player sessions, including 250-character answer options | All correctness checks pass; proposed SLOs met for every session and overall | Production-like staging |
| Coordinated burst | Spike | Simultaneous joins and submissions near question deadlines | All correctness checks pass; proposed SLOs met; no silent loss | Production-like staging |
| Sustained operation | Soak | Repeated quiz cycles, result delivery, cleanup, and stable connections | All correctness checks pass; proposed SLOs met; no unbounded resource growth | Production-like staging |
| Disruption and isolation | Peak | Disconnect and reconnect players; check session separation and presenter failure handling | No cross-session data; failures are visible; recovery follows the agreed policy | Production-like staging |

Reconnect, late-join, duplicate-answer, and presenter-disconnection behaviour are not yet agreed. Define expected outcomes before running the disruption test; do not claim those behaviours currently exist.

## Observability and degradation

* Measure join attempts and confirmations, intended and received question and result deliveries, answer submissions and presenter recordings, end-to-end latency distributions, timeout and error counts, and scoring mismatches.
* Record current connections, Azure SignalR server load and throttling, app-server CPU and memory, presenter browser responsiveness, and message size and rate. Monitor the load generators too.
* Correlate individual test operations without putting player names, quiz answers, or connection identifiers into metric dimensions. Avoid high-cardinality labels and unnecessary sensitive content.
* If connection or processing capacity is exhausted, show an explicit status to presenters and players; do not silently drop answers or imply that an unconfirmed answer was recorded. Define safe admission, recovery, and retry behaviour before implementation.
* Establish operational alert thresholds and rollback triggers after baseline measurements. The Microsoft performance guide recommends monitoring SignalR server load; its benchmarks are not a substitute for testing this workload.

## Backlog

1. **High:** Verify the deployed SKU and capacity; select a staging capacity with connection headroom. Depends on the confirmed load model; protects join and delivery SLOs.
2. **High:** Establish correlated measurements and a load harness without logging answer text or player names. Depends on agreed telemetry and test environment; enables all SLOs.
3. **High:** Run the baseline and peak matrix; profile group fan-out, presenter processing, rendering, and sequential result sends. Depends on items 1 and 2; protects question, answer, and result SLOs.
4. **High:** Design and implement any measured bottleneck fixes while preserving the game contract and correctness. Depends on item 3; protects all SLOs.
5. **High:** Specify and test reconnect, duplicate submission, late join, timeout, and presenter failure handling. Depends on product decisions; protects accuracy and visible failure handling.
6. **Medium:** Run spike and soak tests, validate capacity and costs, and agree alerts and rollback criteria. Depends on items 2 through 5; protects sustained reliability.

> [!CAUTION]
> This plan is an assistive artifact and does not replace professional performance, reliability, or SRE review. Validate SLO targets, error budgets, and rollback triggers with the owning team before acting on them.
