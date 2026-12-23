# Crafted Carnival visual fidelity

## Scope and acceptance

Build on the existing presenter and administration work with a consistent cut-paper visual language across player entry, waiting, questions and feedback, the presenter lobby, and the library and editor. Keep all existing actions and quiz contracts. Cards must grow for long text, controls must remain keyboard accessible, and motion must respect reduced-motion preferences.

## Sequence

1. Give player entry, waiting, question and feedback screens explicit paper-card markup and tactile answer treatments.
2. Refine the existing lobby and administration components with restrained irregular outlines and layered accents, preserving their controls and bounded roster.
3. Update the stylesheet cache key, build and test. Record checks and limitations below.

The player and presenter/admin visual work is independent; validation follows both. Interactive zoom, screen-reader, and large-session performance checks require a configured environment.

## Local authentication

On a loopback URL in the Development environment only, the client uses a local identity with `oid=local-development` so guarded pages can be exercised without MSAL sign-in. Non-Development and remotely hosted Development clients retain MSAL. The server already has no authentication enforcement on the quiz API, so no server bypass was added; the local identity is not a security boundary. The library, editor and presenter still require configured blob storage and quiz data, and the presenter requires SignalR. Do not use a production storage account for local testing.

The `app.css` query string is a manually maintained content hash. Update it when changing that stylesheet.

## Verification (2026-12-22)

* `dotnet restore QuizExperiment.sln`, `dotnet build QuizExperiment.sln --no-restore --verbosity quiet`, and `dotnet test QuizExperiment.sln --no-build --verbosity quiet` succeeded; six tests passed. Restore/build reported existing dependency advisories and package warnings.
* In a local Development browser, checked player join, name validation, waiting, multiple-choice and feedback fixtures, plus the empty library. The loopback identity reached guarded library, editor and presenter routes; editor and lobby used a browser-intercepted sample quiz response, not persisted data. The real presenter SignalR connection and lobby registration were used.
* The `?long=true` multiple-choice fixture renders four answers exceeding 250 characters, including Unicode and long words. At 320×640 and 568×320, the answer elements showed no internal clipping or page horizontal overflow; keyboard Tab moved between answers. Reduced-motion styling was also checked at landscape size.
* The browser reported a missing `BlazorApplicationInsights/JsInterop.js` asset and telemetry errors. Existing backend storage, saving, a complete live game, real production authentication, 200% browser zoom, screen readers, and the 100-player/10-session load scenario were not verified. These remain release validation work; no accessibility or capacity conformance is claimed.
