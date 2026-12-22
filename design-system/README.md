# Design system

What the app actually uses. Open `index.html` to see all of it; the file works on its own, offline.

| Folder | Contents |
|---|---|
| `src/` | Tokens (`tokens.css`), components and avatars from the web app |
| `tokens.json` | The same token values as JSON |
| `app/` | The web app's own styles and screen-size rules |
| `mobile/`, `desktop/` | iPhone theme and UI pieces; desktop connect page |
| `assets/` | App icons, 112 icons, 13 avatar shapes, fonts |
| `preview/` | Source of `index.html` |

To rebuild the previews: `bun install`, then `bun run build`.

Five files in `src/` were trimmed so that unused parts live only in the archive: `tokens.css`, `index.ts`, `primitives/chat.tsx` and `avatar/` (`Avatar.tsx`, `palette.ts`). The untouched versions are in `../archive`. The iPhone files keep their original import paths and need the source app to run.

## Gaps

- No spacing tokens. The app uses the standard Tailwind steps.
- No named border-width tokens beyond the 0.5 px hairline.
- `--ob-violet-fg`, `--ob-black-fg` and `--ob-gray-fg` are used by the app but never defined.
- Full screens (sidebar, composer, settings) depend on live app data and are not included as components.
- The Slack logo is used by the app and was left out on request.
- Apple SF Symbols and Material Symbols are listed by name only.

## Rights

See [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md). Keep `LICENSE` with any copy.
