---
title: QuizzR UI design exploration
description: Compare three playful design directions across player, presenter, and admin experiences.
---

## Goal and approach

Compare three original, colourful, playful design directions for players, presenters, and admins before choosing one for implementation. The audience is workplace groups of mixed ages, historically with technical audiences. Explore clearer flows using current capabilities; label any genuinely new features separately. Inspiration is thematic, not permission to copy brands, characters, or artwork.

The [concept comparison](../designs/ui-design-concepts.md) and its three visual boards are ready for review. Crafted Carnival is the selected direction; the visual treatment and implementation still require validation.

Existing product evidence: the [README](../../README.md) describes quiz creation, presentation, joining, answer timing, and the final leaderboard. The Blazor client currently has a player join screen and multiple-choice answers; a presenter lobby with QR code, join code, player roster, and start action; and an admin quiz library and editor. The presenter view is shared in online meetings. These observations come from repository code, not user research.

## Concept directions

### A. Pixel Party

An upbeat retro arcade, with crisp pixel accents, blocky frames, and modern readable typography. It is not a replica of a particular game.

* Palette: deep indigo, electric cyan, warm yellow, and coral, with pale neutral content surfaces
* Player: a prominent question and four large, labelled answer tiles; a compact progress indicator and clear submitted state
* Presenter: an oversized join code and QR code, pixel-framed player roster, and a clearly separated start action; results become a score-screen reveal
* Admin: a tidy library of block-edged quiz cards and a practical two-pane editor; playful details stay out of the way of form fields
* Motion: brief pixel-step transitions, button press, and score-count effects; no flashing or motion required to understand feedback
* Trade-off: distinctive and potentially appealing to technical audiences, but pixel ornament can become visually busy; validate this hypothesis with participants

### B. Crafted Carnival

A welcoming handmade tabletop of clay-like shapes, cut-paper layers, and imperfect outlines, using original imagery rather than existing studio characters.

* Palette: cream, tomato red, teal, sunflower, and plum, anchored by dark readable text
* Player: a paper question card with chunky tactile answer buttons, a clear selected/submitted state, and minimal decoration around the content
* Presenter: a stage-like lobby with large join information and participant name tags; a simple podium of stacked shapes for results
* Admin: a calm paper-and-card library and editor, with grouped fields and a visible question list; texture is decorative rather than a readability requirement
* Motion: subtle squash, settle, and stop-motion-inspired entrances, with static alternatives
* Trade-off: warm and memorable, but illustration and texture need careful restraint and potentially more bespoke asset production

### C. Quiz Show Pop

An energetic contemporary game show with oversized type, graphic spotlights, confident shapes, and bold colour blocking.

* Palette: midnight navy, vivid violet, aqua, and tangerine, balanced by light reading surfaces
* Player: a high-contrast question with clearly labelled answer panels, an unobtrusive progress indicator, and immediate submission feedback
* Presenter: a broadcast-style shared screen with join code and QR as focal points, player count and roster, and clear stage transitions to answers and podium
* Admin: a restrained, light workspace with coloured status accents, readable quiz cards, and an editor that prioritizes question authoring
* Motion: brief slide and reveal transitions, restrained celebratory podium motion, and a static alternative
* Trade-off: strong on shared screens and comparatively straightforward to systematize; needs distinctive original visual details to avoid feeling generic

## Cross-concept design constraints

* Preserve the existing player, presenter, and admin capabilities and underlying quiz/SignalR contracts unless a later, separately approved implementation requires otherwise.
* Illustrate the player on a phone-sized screen and the presenter and admin on desktop-sized screens, using polished visual concepts with colour, typography, texture, and illustrative details.
* Respect reduced-motion preferences, never convey information by colour or animation alone, use readable text and visible focus, and plan keyboard and touch interaction. Treat accessibility as a validation requirement, not a claim of conformance.
* Explore responsive and usable states, including answer submission, loading or connection problems, an empty library, and editor validation as follow-up work; the initial mockups are illustrative, not functional specifications.
* Treat design examples and possible improvements as hypotheses, not evidence of observed participant needs. Validate with actual players, presenters, and admins.

## Work items

1. Use the confirmed polished visual fidelity, with phone-sized player screens and desktop presenter and admin screens.
2. Produce nine clearly labelled representative mockups: player question, presenter lobby, and admin quiz library for each of the three directions. Keep example content and comparable information consistent across concepts.
3. Accompany each concept with palette, typography, material, motion, and an explanation of how the current join, question, results, library, and editor flows could evolve. Clearly identify any new-feature ideas.
4. Compare the directions for workplace appropriateness, clarity at phone and shared-screen sizes, visual distinctiveness, accessibility, and implementation and asset effort. State assumptions and uncertainties.
5. Invite selection or combination after the comparison; only then develop an implementation plan and acceptance criteria for the chosen direction.

## Acceptance criteria

* Three visibly different original directions, each covering player, presenter, and admin roles, with nine labelled representative visual mockups
* A concrete palette, typography direction, interaction and motion examples, and at least one explicit trade-off for every concept
* Preservation of the purpose and key existing controls in each representative screen, with speculative workflow changes identified
* A comparison that makes clear the concepts are unvalidated, visual concepts are not functional prototypes, and accessibility needs independent verification
* No application code changes during this design exploration; implementation is a separate decision

## Dependencies and parallel work

The three concept explorations can be developed independently. Comparison depends on all three being ready; implementation planning depends on a chosen or combined direction.

## Selected direction and additional requirements

Crafted Carnival is selected for subsequent design and implementation planning. Retain the warm cut-paper and tactile visual language while prioritizing clear text, controls, and feedback.

### Long answers

The current multiple-choice editor and model do not specify a maximum option length, but the [player styles](../../QuizExperiment.Admin/Client/wwwroot/css/app.css) constrain option text to a scrollable 20-pixel area, reduced to 18 pixels on smaller viewports. The redesign must make full answers readily readable and selectable, not merely shrink the text or hide it in a tiny nested scroll area.

* Preserve stored answers and introduce no new length cap. Test at least 250 characters per option, with all four answers at that length, as well as longer existing values, long unbroken words, and representative Unicode text.
* Allow answer cards and the page to grow and scroll as needed; keep every answer accessible and selectable without overlapping content. Preserve full text in the accessible name and avoid colour-only identification.
* Test narrow phone layouts, landscape orientation, 200% zoom, keyboard navigation, and screen readers. Check that long questions and answer options remain readable during timed play and in answer feedback.
* Review authoring and presenter layouts for long options too. No current transport or storage limit has been established; investigate and document any actual limits without breaking existing quiz data.

### Large sessions

Plan for 10 concurrent quiz sessions with 100 players and one presenter each. A full roster cannot consume the whole shared screen; explore a count plus a bounded, readable roster and preserve access to the full list. Any new search, pagination, or virtualized-roster behaviour is a proposal to validate, not an existing feature.

The [performance and reliability plan](../../.copilot-tracking/performance-plans/2026-12-22-performance-slo-plan.md) records the current connection-capacity constraint, proposed SLOs, load profiles, instrumentation, and test matrix. It requires performance and correctness testing before claiming this workload is supported. Preserve presenter-owned scoring and existing quiz and SignalR contracts unless a separate implementation decision approves changes.

### Acceptance additions

* All four 250-character options can be read in full and selected on supported phone layouts and at 200% zoom, including without a mouse. Longer stored answers remain accessible rather than being silently truncated.
* The lobby remains legible at 100 players, exposes the player count, retains join instructions and start controls, and provides a way to inspect the full roster.
* Ten concurrent 100-player sessions pass the reviewed load and correctness criteria in a production-like environment. Record measured results and actual infrastructure settings; do not infer capacity from the UI.
* Loading, connection loss, duplicate submission, late join, presenter interruption, and timeout behaviour are specified and tested before release.

## Open decisions and risks

* The visual mockups are static PNG concept boards, not interactive prototypes.
* Actual animation timings, responsive breakpoints, exact wording, assets, roster interaction, and any new functionality remain undecided.
* Initial concepts are not tested with users and do not establish accessibility conformance.
* Player progress indicators shown in concepts are proposed presentation ideas, not a claim that the current player receives progress data.
* The checked-in one-unit Azure SignalR configuration does not provide enough connection capacity for 1,010 clients. Two units are a connection-count starting point only; throughput and production headroom remain unverified.
