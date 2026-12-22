# Design system

What the app actually uses. Open `index.html` to see all of it; the file works on its own, offline.

| Folder | Contents |
|---|---|
| `src/` | Tokens (`tokens.css`), components and avatars from the web app |
| `tokens.json` | The same token values as JSON |
| `app/` | The web app's own styles and screen-size rules |
| `mobile/`, `desktop/` | iPhone theme and UI pieces; desktop connect page |
| `assets/` | App icons, 112 icons, 13 avatar shapes, fonts, pictures of the full screens |
| `screens/` | The app's real screens. `source/` is the app's own code, in its original folders; `demo/` runs it on sample data |
| `preview/` | Source of `index.html` |

To rebuild the previews: `bun install`, then `bun run build`.

Five files in `src/` were trimmed so that unused parts live only in the archive: `tokens.css`, `index.ts`, `primitives/chat.tsx` and `avatar/` (`Avatar.tsx`, `palette.ts`). The untouched versions are in `../archive`. The iPhone files keep their original import paths and need the source app to run.

## Full screens

In `index.html`, go to Full screens and select one. The app opens in the page and can be used: chats, menus, settings and the sample computer all respond, and nothing is saved or sent. The sample data comes from the source app's developer tools (`apps/web/dev/mock`), not from real use.

`screens/source` has one change from the original: a plain plug icon stands in for the Slack logo in `connections/apps.tsx`.

## Gaps

- No spacing tokens. The app uses the standard Tailwind steps.
- No named border-width tokens beyond the 0.5 px hairline.
- `--ob-violet-fg`, `--ob-black-fg` and `--ob-gray-fg` are used by the app but never defined.
- Full screens run on the app's sample data. Voice calls, the terminal and website icons need a real server, so they do not work in the preview.
- The Slack logo is used by the app and was left out on request.
- Apple SF Symbols and Material Symbols are listed by name only.

## Rights

See [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md). Keep `LICENSE` with any copy.
