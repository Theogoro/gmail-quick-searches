# Gmail Saved Searches

A Chrome extension to create, save and reopen your most-used Gmail searches — from a popup or directly inside Gmail's sidebar.

## Features

- **Popup** — build structured searches (from, to, subject, label, keywords, unread, has attachment) with a live Gmail-query preview.
- **In-Gmail sidebar section** — injected above the Labels group, styled like native Gmail labels. One click opens the search in the same tab.
- **Save the current search** — on any Gmail search view (`#search/...`), a "+" button in the sidebar header captures the URL's query and persists it.
- **Multi-account aware** — searches run on the account the user is currently viewing (`mail/u/N/`), whether triggered from the popup or from an in-Gmail badge.
- **Reactive** — chips refresh automatically when saved searches change (via `chrome.storage.onChanged`).

## Installation (unpacked)

```bash
npm install
npm run build
```

Then in Chrome:

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the generated `dist/` folder.

## Development

```bash
npm run build:watch   # rebuild dist/ on every change
npm test              # run Jest suite
npm run test:watch    # watch mode
npm run typecheck     # tsc --noEmit
```

After a rebuild, click the reload icon on the extension in `chrome://extensions`, then refresh the Gmail tab.

## Architecture — hexagonal (ports and adapters)

```
src/
├── domain/         # pure business logic, no I/O
│   ├── savedSearch.ts
│   ├── searchCriteria.ts
│   ├── searchQueryBuilder.ts       # SearchCriteria -> Gmail query string
│   ├── buildGmailUrl.ts            # (query, account) -> full Gmail URL
│   ├── parseGmailAccountFromUrl.ts # URL -> account index (u/N)
│   └── parseGmailSearchFromUrl.ts  # URL -> raw search query
├── application/    # use cases
│   ├── createSavedSearch.ts
│   ├── listSavedSearches.ts
│   ├── deleteSavedSearch.ts
│   └── runSavedSearch.ts
├── ports/          # interfaces the core depends on
│   ├── savedSearchRepository.ts
│   ├── gmailNavigator.ts
│   ├── gmailAccountResolver.ts
│   └── idGenerator.ts
├── adapters/       # concrete I/O implementations
│   ├── chromeStorageSavedSearchRepository.ts
│   ├── chromeTabGmailNavigator.ts       # popup — opens a new tab
│   ├── sameTabGmailNavigator.ts         # content script — navigates in place
│   ├── chromeTabsAccountResolver.ts     # popup — reads active Gmail tab
│   ├── locationAccountResolver.ts       # content script — reads window.location
│   └── cryptoIdGenerator.ts
└── ui/             # composition roots (wire adapters into use cases)
    ├── popup.ts
    └── badges.ts   # content script injected into mail.google.com
```

The domain has **zero dependencies** on Chrome APIs or the DOM. Use cases depend only on ports. Adapters implement those ports and are the only place that touches `chrome.*` or `window.*`. Both UI entry points compose the same use cases with different adapter wiring.

## Testing

All business logic and adapter behavior is covered by Jest tests in `tests/`. Adapters are tested against small fakes (in-memory repo, fake tabs, fake storage area) — no real Chrome APIs needed.

```bash
npm test
# Test Suites: 14 passed, 14 total
# Tests:       59 passed, 59 total
```

## Build output

`npm run build` emits to `dist/`:

- `popup.html`, `popup.css`, `popup.js` — extension action popup (ESM).
- `badges.js`, `badges.css` — content script injected into `https://mail.google.com/*` (IIFE, required for content scripts).
- `manifest.json` — Manifest V3 with `storage` + `tabs` permissions and `https://mail.google.com/*` host permission.

## Notes

- The in-Gmail section is anchored by a CSS selector targeting Gmail's (minified) sidebar structure. If a Gmail UI update breaks it, update `ANCHOR_SELECTOR` in [src/ui/badges.ts](src/ui/badges.ts) — a `MutationObserver` re-mounts the section on SPA re-renders.
- Searches captured via the in-Gmail "+" button are stored as free-text `keywords` so any Gmail operator works verbatim (`has:attachment older_than:30d label:work`, etc.).
