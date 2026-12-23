---
title: QuizzR UI design concepts
description: Compare three visual directions for player, presenter, and admin experiences.
---

## How to compare the concepts

Each board shows three illustrative screens: a player answering on a phone, a presenter opening a lobby on a desktop, and an admin browsing the quiz library on a desktop. The same example content is used throughout.

Crafted Carnival is the selected direction for further work. The [exploration plan](../plans/ui-design-exploration.md#selected-direction-and-additional-requirements) adds long-answer and large-session requirements that are not represented in the initial boards.

1. [Pixel Party board](./assets/pixel-party.png)
2. [Crafted Carnival board](./assets/crafted-carnival.png)
3. [Quiz Show Pop board](./assets/quiz-show-pop.png)

The images are static concept art, not functional prototypes or final specifications. QR patterns, the example address, the quiz code, names, and quiz content are placeholders. Do not expect the QR patterns to scan. The boards show only representative screens: existing capabilities omitted from the pictures, including AI-assisted quiz creation, folder breadcrumbs, and delete confirmation, must remain available in any implementation.

These are design hypotheses, not research findings or accessibility conformance claims. Validate them with players, presenters, and admins before choosing a direction.

## Pixel Party

An arcade-inspired direction built from crisp geometric pixels, chunky outlines, and high-energy accents against quieter reading surfaces.

* Starting palette: indigo `#101B53`, cyan `#42D5E8`, yellow `#FFE640`, coral `#FF796B`, and warm white `#FAFAF5`. These are proposed tokens, not sampled or validated colours.
* Typography: a readable geometric sans-serif for questions and controls; reserve pixel-inspired display lettering for short headings and decorative details.
* Material: flat panels, stepped corners, and small pixel motifs. Keep the question and answer text free of texture.
* Motion: short stepped entrances, a tactile button press, and a count-up score reveal. Replace these with immediate state changes when reduced motion is requested.
* Trade-off: distinctive and playful, but an overly dense pixel treatment could compete with quiz content. It needs testing at shared-screen sizes.

### Flow ideas

* Join: give the quiz code a large, high-contrast field and make the next step clear.
* Question: use four labelled answer tiles. Selecting an answer submits it, matching the current flow.
* Results: show answer feedback and the final leaderboard as an arcade-style score reveal without making animation necessary to understand the result.
* Library: use block-edged cards, visible folder navigation, and labelled present, edit, and delete actions.
* Editor: keep the question list and authoring form readable; use pixel accents for section headings and feedback, not form controls themselves.

## Crafted Carnival

A handmade tabletop direction combining cut-paper layers, clay-like shapes, soft shadows, and warm colours.

* Starting palette: cream `#F8F0DE`, tomato `#D94A35`, teal `#1C7F80`, sunflower `#FFBD32`, and plum `#643B58`. These are proposed tokens, not sampled or validated colours.
* Typography: a friendly rounded sans-serif with a conventional, readable text face for longer labels and form content.
* Material: lightly textured paper, imperfect silhouettes, and soft tactile depth. Texture should never be required to read text or identify a control.
* Motion: a small squash-and-settle response and occasional stop-motion-inspired entrances, with immediate static alternatives.
* Trade-off: warm and distinctive, but polished illustration and textures may require more bespoke asset work and careful restraint.

### Flow ideas

* Join: place the code field on a paper card with one prominent next action.
* Question: present the question on a paper panel above tactile, labelled answer buttons. Selecting an answer submits it.
* Results: reveal feedback on a card and arrange the final leaderboard as a simple stacked podium.
* Library: group quizzes and folders on calm paper surfaces with clearly labelled actions.
* Editor: organize fields into simple paper panels while keeping the question list and validation messages easy to scan.

## Quiz Show Pop

A broadcast-inspired direction using bold colour blocks, oversized type, and graphic spotlights, paired with a quieter admin workspace.

* Starting palette: navy `#071B50`, violet `#5927EC`, aqua `#35CFCB`, orange `#FF8C2D`, and off-white `#FAF9F4`. These are proposed tokens, not sampled or validated colours.
* Typography: a bold contemporary sans-serif for headlines and a clear, less condensed weight for questions, controls, and forms.
* Material: clean panels, confident shapes, and restrained stage graphics; keep the admin library largely light and neutral.
* Motion: brief slide and reveal transitions with a short podium celebration. All states must also work without motion.
* Trade-off: strong visual hierarchy for a shared screen and comparatively straightforward implementation, but it needs distinctive original details to avoid a generic game-show look.

### Flow ideas

* Join: focus attention on the code and use a single clear next action.
* Question: use large, labelled answer panels with a high-contrast question. Selecting an answer submits it.
* Results: use a stage-like transition into the answer chart and final podium, keeping results readable if movement is disabled.
* Library: place coloured actions on a neutral canvas so quiz titles and folder names remain easy to find.
* Editor: prioritize the question form and question list, with bold accents reserved for primary actions and validation.

## Comparison

These assessments are provisional and require user and implementation testing.

| Consideration | Pixel Party | Crafted Carnival | Quiz Show Pop |
|---------------|-------------|------------------|---------------|
| Workplace fit | Energetic, retro, and potentially appealing to technical audiences; validate this assumption | Friendly and informal; check whether the handmade tone suits the event | Broadcast-like and adaptable to a range of workplace events |
| Player phone | Large labelled tiles; avoid pixel detail around text | Tactile-looking full-width answers; ensure textures do not reduce clarity | Bold question and answer hierarchy; verify colour contrast |
| Shared presenter screen | Large join information framed by arcade motifs | Warm stage and name tags; verify fine textures remain legible | Strong broadcast hierarchy; check vivid backgrounds do not distract |
| Distinctiveness | Retro pixels and blocky edges | Cut paper and tactile forms | Spotlights and bold graphic shapes |
| Asset and implementation effort | Medium: pixel decorations and consistent stepped shapes | Higher: bespoke textures, illustration, and tactile effects | Medium: graphic shapes and typography, with fewer bespoke textures |
| Accessibility risks to investigate | Pixel lettering, small motifs, contrast, and stepped motion | Texture behind text, contrast, irregular shapes, and movement | Saturated colours, glare, moving backgrounds, and contrast |

## Shared interaction and accessibility requirements

* Preserve labels and visible feedback independently of colour, shape, sound, and motion.
* Support keyboard and touch interaction, visible focus, readable text, and responsive layouts.
* Respect reduced-motion preferences and do not rely on animation to communicate an outcome.
* Design and test loading, connection problems, empty library, validation, answer submission, and error recovery states before implementation.
* Check contrast, focus order, touch targets, text resizing, screen-reader announcements, and shared-screen readability in the actual implementation. The images alone cannot establish conformance.
* Retain existing quiz types, quiz data compatibility, presenter-owned scoring, and SignalR behaviour unless separately approved.

## Proposed changes and open decisions

The layouts, visual hierarchy, motion treatments, and placement of existing actions are proposals. The boards are not a commitment to change quiz functionality. A player progress indicator was mentioned in the exploration plan but is not shown on these boards; showing it may require additional information to be sent to players and must be considered as a separate feature.

Choose one direction or combine elements across them. After selection, validate the chosen approach with users and create a separate implementation plan covering the remaining screens, states, accessibility checks, assets, and tests.
