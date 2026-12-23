# Presenter UI implementation

## Scope and acceptance

Apply the Crafted Carnival palette and paper-stage treatment to the presenter lobby, questions, answer reveal, and leaderboard without changing quiz contracts, scoring, or SignalR names. Keep join instructions, QR code, code, start action, and player count visible. Show at most 12 names in the lobby preview and provide a keyboard-accessible, bounded full roster that includes every player. Presenter question and result text must wrap without clipping, including long unbroken words.

## Sequence and validation

1. Update the lobby and its registration feedback; the roster is a presentation-only view of existing presenter state.
2. Update question, answer reveal, and podium presentation; these changes are independent of the lobby.
3. Add scoped responsive styles and check keyboard access and readable focus. Build and run the existing tests.

The shared-screen design, assistive technology, zoom, and 100-player performance still require interactive validation in a configured environment. This UI change does not establish server capacity or accessibility conformance.

## Verification (2026-12-22)

* `dotnet test QuizExperiment.sln --no-restore --verbosity quiet`: 5 model tests passed.
* `dotnet build QuizExperiment.sln --no-restore --verbosity quiet`: blocked by Razor errors in concurrently modified `Shared/Edit/CommonQuestion.razor`, `Shared/Edit/QuestionList.razor`, and `Shared/Manage/RootComponent.razor`. Rebuild after those changes are corrected.
* No browser, keyboard, screen-reader, long-answer, or 100-player interaction test was performed. Validate these in a configured running environment; a bounded roster is not evidence of server capacity.
