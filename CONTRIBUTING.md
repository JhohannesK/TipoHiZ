## 👨‍💻 Prerequisite Skills to Contribute

### Contribute in Components/CSS

-  [Typescript](https://www.typescriptlang.org/)
-  [TailwindCSS](https://tailwindcss.com/)

### Contribute in framework

-  [Next.js 16.4.5](https://nextjs.org/docs) — patched floor after the November 2026 advisories. Also read [`AGENTS.md`](AGENTS.md) and `node_modules/next/dist/docs/` before App Router changes (`proxy.ts`, no `next lint`)

### Contribute in state-management

-  [Zustand](https://zustand.docs.pmnd.rs/getting-started/introduction)

---

## 💥 How to Contribute

[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](https://github.com/JhohannesK/TipoHiZ/pulls)
[![Open Source Love](https://badges.frapsoft.com/os/v1/open-source.png?v=103)](https://github.com/JhohannesK/)

-  Take a look at the existing [Issues](https://github.com/JhohannesK/TipoHiZ/issues) or [create a new issue](https://github.com/JhohannesK/TipoHiZ/issues/new/choose)!
-  [Fork the Repo](https://github.com/JhohannesK/TipoHiZ/fork). Then, create a branch for any issue that you are working on. Finally, commit your work.
-  Create a **[Pull Request](https://github.com/JhohannesK/TipoHiZ/compare)** (_PR_), which will be promptly reviewed and given suggestions for improvements by the community.
-  Add screenshots or screen captures to your Pull Request to help us understand the effects of the changes proposed in your PR.

---

## 🤓 HOW TO MAKE A PULL REQUEST:

**1.** Start by making a Fork of the [**TipoHiZ**](https://github.com/JhohannesK/TipoHiZ) repository. Click on the <a href="https://github.com/JhohannesK/TipoHiZ/fork"><img src="https://i.imgur.com/G4z1kEe.png" height="20" width="20"></a>Fork symbol at the top right corner.

**2.** Clone your new fork of the repository in the terminal/CLI on your computer with the following command:

```bash
git clone https://github.com/<your-github-username>/TipoHiZ
```

**3.** Navigate to the newly created TipoHiZ project directory:

```bash
cd TipoHiZ
```

**4.** Set upstream command:

```bash
git remote add upstream https://github.com/JhohannesK/TipoHiZ.git
```

**5.** Create a new branch:

```bash
git checkout -b YourBranchName
```

**6.** Sync your fork or your local repository with the origin repository:

-  In your forked repository, click on "Fetch upstream"
-  Click "Fetch and merge"

### Alternatively, Git CLI way to Sync forked repository with origin repository:

```bash
git fetch upstream
```

```bash
git merge upstream/preview
```

### [Github Docs](https://docs.github.com/en/github/collaborating-with-pull-requests/addressing-merge-conflicts/resolving-a-merge-conflict-on-github) for Syncing

**7.** Make your changes to the source code.

**8.** Stage your changes:

⚠️ This repo uses **pnpm** (`pnpm-lock.yaml`). Do not add a `package-lock.json`. If you change `package.json` / `pnpm-lock.yaml`, say why in the PR and add the `dependencies` label (see `.github/pull_request_template.md`).

<!-- ⚠️ **Make sure** not to run the commands `git add .` or `git add *` -->

<!-- > Instead, stage your changes for each file/folder
>
> By using public path it means it will add all files and folders under that folder, it is better to be specific -->

```bash
git add .
```

_or_

```bash
git add "<files_you_have_changed>"
```

**9.** Commit your changes:

```bash
git commit -m "<your_commit_message>"
```

**10.** Push your local commits to the remote repository:

```bash
git push origin YourBranchName
```

**11.** Create a [Pull Request](https://help.github.com/en/github/collaborating-with-issues-and-pull-requests/creating-a-pull-request)! to the `preview` branch.

**12.** **Congratulations!** You've made your first contribution to [**TipoHiZ**](https://github.com/JhohannesK/TipoHiZ/graphs/contributors)! 🎉🙌🏼

---

## Building and Running TipoHiZ

Once you have completed the above steps, you are ready to build and run TipoHiZ.

1. Run `pnpm install` in the project root (`postinstall` runs `prisma generate`).
2. Copy `.env.example` to `.env`. Typing works with empty values. For login/register/OAuth set `MONGODB_URI`, `BETTER_AUTH_SECRET`, and `BETTER_AUTH_URL`. Feedback send needs `RESEND_API_KEY`, `FEEDBACK_TO_EMAIL`, and `FEEDBACK_FROM_EMAIL` (otherwise `POST /api/feedback` is 503).
3. Run `pnpm dev` to start a local dev server on [port 3000](http://localhost:3000). Use <kbd>Ctrl+C</kbd> to kill it.
4. Optional: `pnpm ts-check`, `pnpm lint`. Pre-commit (husky) runs both plus Prettier (`npx prettier --write .` then `git add .`). CI does **not** run Prettier. Do not use `bin/install.sh` (`pnpm ci` is unimplemented).
5. Tests (same order as `.github/workflows/ci.yml` on PRs to `preview`):

```bash
pnpm test:unit              # Vitest, no env
pnpm exec playwright install chromium   # first e2e only
pnpm build && CI=true pnpm test:e2e     # production server; auth stubbed
```

`e2e/known-failures.spec.ts` uses `test.fail` — those cases passing as expected-fail does **not** mean the product bugs are fixed. See README **Testing**.

Optional guest-path browser proof (not in CI): `.cursor/skills/verify-tipohiz/scripts/tipohiz-verify.mjs` (`launch` / `doctor` / `drive`). One `next dev` per checkout. Recipes in `features/`. Launch strips auth/OAuth/`CI` from the child; it does **not** strip `RESEND_*` / `FEEDBACK_*`.

### Language word lists

Home-page Globe selector writes `userConfig.language` (`english` | `spanish` | `french`) and calls `resetTest`. `TextArea.tsx` loads from `modules/TextFiles/` as:

| `language`           | `type=default` | `type=punctuation`                                      | `type=numbers` |
| -------------------- | -------------- | ------------------------------------------------------- | -------------- |
| `english`            | `default.json` | `punctuation.json`                                      | `numbers.json` |
| `spanish` / `french` | `{lang}.json`  | `{lang}_punctuation.json` (fallback `punctuation.json`) | `numbers.json` |

`category` (`time` \| `words`) is a real mode switch, not a label. It changes the palette row (`time` vs `wordCount`), `generatePassage` length, which clock starts (`useTimer` vs `useElapsed`), the finish condition, and the results card (`formatTestMode` → `words N <language> <mode>` vs `time Ns <language> <mode>`). `modules/TextFiles/code.json` is unused (`Constants.options.type` has no `code`; palette removed it).

To add a typing language:

1. Add `{language}.json` (and optionally `{language}_punctuation.json`) under `modules/TextFiles/`.
2. Extend `Language` + `languageOptions` in `lib/i18n/translations.ts`.
3. Do not add German unless you also add `german.json` — the settings dialog option is a no-op.

Three language UIs:

| Surface                     | Wired?                                   |
| --------------------------- | ---------------------------------------- |
| Home Globe                  | Yes → `userConfig.language`              |
| Settings `<select>`         | No (`onChange` missing; includes German) |
| Results language `<select>` | Decorative                               |

The results `mode:` line is `formatTestMode` (`lib/results/display.ts`): `words N <language> <type>` or `time Ns <language> <type>`. `displayedResult` uses the **saved** language when the live log is empty or matches `saved.log`. Changing the Globe (or `userConfig.language`) after the run does not rewrite a stored card. A new live log that does not match the saved one uses current `userConfig`.

`lib/i18n/translations.ts` chrome strings are unused. UI chrome stays English.

### Time vs words

Defaults live in `modules/_constants.ts`: `TimeSec: 30`, `WordCount: 10`, times `[15, 30, 60, 120]`, words `[10, 25, 50, 100]`. Invalid word counts fall back through `resolveWordCount()`.

|                    | Time                                                            | Words                                                                                                                                                                                                                                     |
| ------------------ | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Passage            | `generatePassage(bank)` — full shuffled bank                    | `generatePassage(bank, resolveWordCount(wordCount))`                                                                                                                                                                                      |
| Start              | first printable key → `countdown.run()` (`useTimer`)            | first printable key → `elapsed.run()` (`useElapsed`)                                                                                                                                                                                      |
| During             | countdown digits                                                | countdown slot is an empty `min-h-7`; `data-testid="words-progress"` (`wordPositionLabel`, e.g. `3/10`) only while `elapsed.running && !disabled`. Position is clamped to `1…count`; invalid totals render `1/1` (never `0/N` or `26/25`) |
| Finish             | remaining time hits **1s** (`hooks/useTimer.ts`)                | `wordsTestFinished()` in `lib/words.ts`: `nextIndex >= total`, **or** last word typed exactly. A wrong last word does not finish until it is fixed or Space advances `nextIndex`                                                          |
| Duration for stats | configured `time` seconds, not wall clock                       | `span * N / (N - 1)` from the first keystroke to the last, floored at 1ms (`testDuration()`). The first keystroke is `t = 0`, so `span` is only the later gaps and `N / (N - 1)` counts that opening character                            |
| Results time card  | `formatTime` → `HH:MM:SS` (`Math.floor`; negative → `00:00:00`; non-finite is **not** clamped — `NaN` renders `NaN:NaN:NaN`) | `formatElapsedStat` → `21.95s` (`toFixed(2)`; non-finite / ≤0 → `0.00s`)                                                                                                                                                                  |

`TextArea.tsx` reloads the word bank on `[type, language]` only. Category / wordCount / time changes must go through `resetTest` (`lib/reset.ts`). That path bumps a monotonic `resetGeneration` so a stale async load cannot overwrite a newer passage. Do not add those fields to the TextArea effect.

Hidden textarea (`data-typing-field="true"`) is the only typing surface. Three handlers, in order:

1. `onKeyDown` — skip `isComposing` and `typingShortcutsBlocked`. Printable or Backspace (no ctrl/alt/meta, not Enter/Tab) calls `HandleText`, `preventDefault`, and sets `suppressInputRef` until `setTimeout(0)` so the same key does not also fire `beforeinput` / `input`.
2. `onBeforeInput` — skip if blocked or suppressed. `keysFromBeforeInput` (`lib/handle-text.ts`): `deleteContentBackward` → `['Backspace']` (payload ignored); non-empty `data` → one key per character; `deleteContentForward` / empty / missing → `[]`.
3. `onInput` — skip if blocked or suppressed. Otherwise each character of `value` goes through `HandleText`, then the field is cleared. This is the mobile VK fallback when keydown/beforeinput never fired.

If keys do nothing on a phone, the hidden input lost focus (also focused from pointer on the `h-28` passage). Header collapses to a hamburger below `md` (`components/header.tsx`) so 320–414px does not scroll sideways.

### Keystroke log and results

Every handled key is appended in `lib/stats/record.ts` (`appendKeystroke`). Timestamps are ms from the first key after `resetKeystrokeClock()` (`lib/stats/clock.ts`). Extra letters cap at `MAX_EXTRA_LETTERS = 10`.

Authoritative stats: `lib/stats/calculate.ts` → `calculateStats({ log, words, durationMs })`. Consistency is MonkeyType-style kogasa on **per-second raw WPM**, window trimmed to first→last **non-zero** sample so a trailing zero tail from configured duration does not force 0%. Chart ticks: `xAxisLabels(n)` always keeps 1 and the last sample; step 1/5/10/15/30 by count; `spaceAxisLabels` / `ticksClear` drop collisions on a 248px plot. Last **label** is `formatLastSecond` (tenths of `durationSeconds`); a 121-sample words run with duration 120.4 labels `1, 30, 60, 90, 120.4`. Keystrokes past the last bucket fold into that second (`secondIndex` clamps to `seconds - 1`).

`syncKeystrokeStats()` updates store `errorCount` / `typedEntries` with a **1s placeholder** duration. Do not wire a live WPM HUD off that helper without passing real `durationMs`.

`lib/utils.ts` (`accurateWPM`, `calculateAccuracy`) is still used by **Vercel usage events**, not the results page. Words-mode `test_finished.duration` is `userConfig.time`, not elapsed.

`persistFinishedTest()` (`lib/stats/persist-client.ts`) builds `SavedTestResult` and:

| Mode           | Where                                                                                                                                                                                                                                                                                     |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Guest          | `localStorage` `tipohiz.results` (cap `GUEST_RESULT_LIMIT = 50`) + `sessionStorage` `tipohiz.lastResult`                                                                                                                                                                                  |
| Account        | `POST /api/results` `{ result: submissionOf(result) }`. `postResults` treats HTTP `!ok` **and** a thrown `fetch` as failure → `saveGuestResult`. A network error does not drop the run                                                                                                    |
| Sign-in        | `components/result-sync.tsx` sets account mode and `POST /api/results/migrate` (max 50). `clearGuestResults` only after `response.ok`. Throw / 4xx / 5xx leaves guest rows in place                                                                                                       |
| Signed-in list | `GET /api/results` newest **500**. On 401/500/`fetch` throw, `accountResultsFromResponse(false)` → `[]`, but `visibleSavedResults` still **merges** local `tipohiz.results` + `tipohiz.lastResult` (dedupe by `id`, account primary, first-wins). Distinct from POST failure → guest copy |

Persist is invoked from two places. Do not add a third without the same one-shot guards.

| Mode  | Caller                                                                                          | Guard |
| ----- | ----------------------------------------------------------------------------------------------- | ----- |
| Time  | `hooks/useTimer.ts` when the bound is hit                                                       | `exitCallback !== null`. Home passes `wordsMode ? null : trackTestFinished`, so a words-mode countdown never persists or navigates even if it ran. Order: exit callback → persist → `router.push('/results')`. `reset()` before the bound skips persist. |
| Words | `finishWords` on the home page via `HandleText` → `finishWordsTest`                             | `setDisabled(true)` then `shouldPersistFinishedWords({ alreadyFinished: finishedRef.current, category })`. First success sets `finishedRef`. `reset()` clears it. Time-mode `HandleText` never persists this way (`category !== 'words'`). |

Empty `keystrokeLog` → `buildFinishedResult()` returns null → persist no-ops. Time mode still navigates to `/results`.

Results page (`app/(Base)/results/page.tsx`) shows net + raw WPM lines, error dots, hover/focus tooltip, keyboard arrows. The per-second table stays in the DOM inside `sr-only` for a11y / e2e.

### Restart shortcuts

`userConfig` (category, time, wordCount, type, language) is never cleared by restart.

| Context | Shortcut                                | Behavior                                                                                    |
| ------- | --------------------------------------- | ------------------------------------------------------------------------------------------- |
| Home    | **Shift+Enter** or **Tab then Enter**   | `reset-test-button.tsx` → `resetTest` + timer reset. `test_restarted` `{ how: 'shortcut' }` |
| Home    | Restart button                          | same path, `{ how: 'button' }`                                                              |
| Home    | Tab alone                               | `preventDefault`; arms the Tab+Enter chord                                                  |
| Results | **Shift+Enter**                         | `resetStates()`, `/`, `test_restarted` `{ how: 'shortcut' }`                                |
| Results | **Tab** (not on an interactive control) | same navigation, **no** `test_restarted` event                                              |

Footer copy matches the home chord. Results Tab is a different handler (`lib/results/restart-key.ts`).

While the Feedback dialog is open (`feedbackStore.open` or focus inside `[data-feedback-dialog]`), `typingShortcutsBlocked` is true: home Tab+Enter / Shift+Enter, results Tab / Shift+Enter, and typing sounds all no-op. Escape closes and returns focus to the trigger (`e2e/feedback-keys.spec.ts`).

### Feedback form

Footer `Feedback` (`components/footer.tsx` → `components/feedback-form.tsx`) on every `(Base)` page. Hidden while a test is running (`feedbackStore.testActive`: `aria-hidden`, `tabIndex=-1`, `pointer-events-none`). No session required. Optional email seeds from the Better Auth session on first open.

`POST /api/feedback` (`app/api/feedback/route.ts`) emails via Resend. All three of `RESEND_API_KEY`, `FEEDBACK_TO_EMAIL`, `FEEDBACK_FROM_EMAIL` must be set or the route returns **503** `{ error: 'Feedback is unavailable right now.' }` and sends nothing. Typing still works with those empty.

| Check | Result |
| ----- | ------ |
| Honeypot `website` non-empty string after trim | 200 `{ ok: true }`, no mail, no rate-limit. Missing, non-string, or whitespace is not a honeypot (Zod strips the extra key) |
| `elapsedMs` < `MIN_FILL_MS` (3000) | same fake 200. Fractional values count (`2999.9` is still under). `3000` sends |
| Schema fail (message trim 10–2000, optional email ≤254 empty-or-valid, `elapsedMs` finite ≥0, context strings ≤300) | 400 `{ error: 'Invalid feedback' }`. Omitted email is fine; the client always sends `email.trim()` (possibly `""`) |
| Missing mail env | 503 |
| Rate limited | 429 `"You've sent a few already. Try again in a minute."` |
| Mongo / rate-store throw | log `mongoErrorLabel` (no IP / body / key), **still send** |
| Resend `!ok` or thrown `fetch` | 502 `"Couldn't send. Try again."` |
| Success | 200 `{ ok: true }`; `reply_to` only when email is non-empty |

Client `elapsedMs` is `performance.now()` since dialog open, **not** `Date.now()`. It waits out the remaining 3s before POST so a fast typer rarely hits the fake-200. Close bumps `requestId` and ignores an in-flight response (does not abort the HTTP call). 502/503 UI copy is `"Couldn't send right now."` plus a GitHub issues link; 429 uses the server sentence.

Rate stamps: Mongo `feedback_rate` through `sharedMongoDatabase()` (same `MONGODB_URI` as results). IP from `x-forwarded-for` first hop else `x-real-ip` else `unknown`, stored as SHA-256 hex. Caps: **3 / 10 min** and **20 / day**. TTL index on `createdAt` (86400s); index create is attempted once. `limited` skips insert. Insert runs **before** Resend — a later 502 still consumed a slot. Unset `MONGODB_URI` throws inside `enforceFeedbackRate`; the route catches and sends anyway.

Mail context: page, theme, `modeLabel()` (`words N` / `time T` — **not** `formatTestMode`), userAgent, each clipped to 300 chars. Subject `TipoHiZ feedback: ` + first 60 chars of the message with newlines flattened. HTML is `escapeHtml`'d.

### Themes

21 ids in `components/expo/theme.constant.ts` (includes `serika-dark`, `nord`, `dracula`, `carbon`, `botanical`, `olivia`). Default `dark-gray` (`app/layout.tsx`). Hover/focus preview: `hooks/useThemePreview.ts` paints the class on `<html>`; click commits via next-themes. Persistence is **`localStorage` key `theme`**. `userConfig.theme` / `ConfigActions.setTheme` exist and are unused by the theme UI — do not mix the two.

Main text (`--input` on `--background`) is ≥ 4.5:1 on every theme (`LEGACY_MAIN_TEXT_BELOW_AA` is empty). Cyberpunk caret is `--cursor: 60 100% 50%` (yellow), not the magenta used for errors. Typing roles on `cyberpunk` (`wrong_char`), `light-orange` (`correct_char` / `wrong_char` vs `--input`), and `chrismas` (`input` / `correct_char` / `wrong_char`) were split so they stay readable; do not collapse those tokens.

### Auth (optional)

| Path                        | Role                                                                                          |
| --------------------------- | --------------------------------------------------------------------------------------------- |
| `/login`                    | Credentials + OAuth entry. Provider errors land here (`?error=` → `formatAuthErrorCode`)      |
| `/register`                 | Server action; schema in `lib/validation/auth.schema.ts`                                      |
| `/api/auth/[...all]`        | Better Auth `GET`/`POST` handlers                                                             |
| `GET\|POST /api/results`    | Session required (`userIdFromSession`: missing / blank / whitespace `user.id` → 401). Server **recomputes** stats from `log` + `words` + client `durationSeconds` |
| `POST /api/results/migrate` | Session required. Max 50 guest results                                                        |
| `POST /api/feedback`        | Public. Resend mail; no session. Fail-closed on missing env; fail-open if the rate store is down |

Typing does not require a session. `proxy.ts` matcher is only `/login` and `/register`. Cookie **presence** 307s those paths to `/` (`getSessionCookie`); it does not call `getServerSession`. Other routes skip the cookie check. Login/register still confirm the session on the server. Register password rule of thumb: ≥8, upper, lower, digit. The special-character regex currently requires the literal prefix `A-Za-z0-9` — treat that as a known trap, not a real complexity rule.

`resolveAuthBaseUrl()`: explicit `BETTER_AUTH_URL` wins (trailing slash stripped). Else Vercel production → `https://$VERCEL_PROJECT_PRODUCTION_URL`; else `https://$VERCEL_BRANCH_URL`. Trusted origins = `BETTER_AUTH_TRUSTED_ORIGINS` + `BETTER_AUTH_URL` + `https://$VERCEL_URL` only — **not** the fallback hosts. Preview CORS/403: list the branch URL in `BETTER_AUTH_TRUSTED_ORIGINS`. Rate limits use the database. The first auth use ensures a unique index on `rateLimit.key`, and a MongoDB outage is logged without stopping startup. The dashboard plugin is `dash()` and uses optional `BETTER_AUTH_API_KEY`. Adapter transactions follow `mongoTransactionsEnabled(MONGODB_URI)`: on for `mongodb+srv://` or `replicaSet=`, off for standalone localhost.

Credential failures always render **`Invalid email or password`**. Duplicate sign-up uses generic copy, and some duplicate codes return `{ success: true }` so the client cannot tell the email is already registered (`lib/auth/error-messages.ts`). OAuth / magic-link query codes map there too (`INVALID_TOKEN` / `TOKEN_EXPIRED` → “This link is invalid or has expired.”; `account_not_linked` / `unable_to_link_account` → use the original method; unknown → “Sign-in failed. Try again or use another method.”).

Account linking (`auth.ts`): enabled, `allowDifferentEmails: false`, `requireLocalEmailVerified: true`, `trustedProviders: []`. Google/GitHub only link on a verified email. Twitter/X often has no verified email → stays a separate identity.

`POST /api/results` accepts `{ result: submission }` **or** a bare submission. Upsert is **`$setOnInsert` only** (`resultUpsertWrite`): same `id` + `userId` is first-write-wins. Duplicate-key `11000` is swallowed. The 200 body is still `resultFromSubmission` of the **latest** payload, which can disagree with the stored row. `GET` returns `{ results }` newest **500**.

`resultSubmissionSchema` (`lib/validation/result.schema.ts`): `id` 8–64, `durationSeconds` positive max 3600, `wordCount` 0–10000, `words` max 2000 (`string` max 128), `log` max 20000. Compact tuple: key 1–16 chars, expected max 8, kind enum, `timestampMs` 0–86_400_000, `wordIndex` 0–10_000. Client-sent WPM fields are ignored. The server **trusts client `durationSeconds`** for WPM scaling (a shortened duration inflates WPM) and **trusts client `wordCount`** on the dashboard recent list. Stats themselves are replayed from the log.

### 🐳 Docker (optional, stale)

`Dockerfile` uses **npm**, not pnpm, and compose does not pass env or start MongoDB. Auth will not work. Prefer `pnpm install && pnpm dev` locally.

-  **Ensure Docker is Running**
-  `docker compose up` (or `-d`) from the repo root
-  Open http://localhost:3000
-  `docker compose down` when done. Other commands: [Docker Compose getting started](https://docs.docker.com/compose/gettingstarted/).

**_:🏆🏆🏆: After this, the maintainers will review the PR and will merge it if it helps move the TipoHiZ project forward. Otherwise, it will be given constructive feedback and suggestions for the changes needed to add the PR to the codebase._**

---
