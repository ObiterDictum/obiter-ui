# Brand assets

Shared source-of-truth artwork for Obiter surfaces. Lives here because apps
consume it: favicons, the desktop app icon, and anywhere the mark is needed as
a file instead of as markup.

Import through the package export, never by relative path across workspaces:

```ts
import markUrl from '@obiter/ui/brand/obiter-mark.svg'
import favicon from '@obiter/ui/brand/logo/mark-32-ink-transparent.png'
```

## What is here

| Path                               | Use                                                |
| ---------------------------------- | -------------------------------------------------- |
| `obiter-mark.svg`                  | Flip-proof comma mark.                             |
| `favicon.svg`                      | Browser favicon: ink mark, cream in dark mode.     |
| `obiter-wordmark.svg`              | Mark plus OBITER type.                             |
| `redact-icon.png`                  | Redact icon derived from the sand-background mark. |
| `logo/mark-<size>-<colourway>.png` | Raster ladder, 16px to 1024px.                     |

Colourways are `ink` (dark mark, light surfaces), `cream` (light mark, dark
surfaces), each as `-transparent`, plus `-on-sand` and `-on-night` where a baked
background is needed (favicons render badly on transparency in some clients).

## Not here

The mark rendered _in the app_ is markup, not a file:
`src/react/primitives/obiter-mark.tsx` exports `ObiterMark`, inline JSX so it
inherits `currentColor` and tracks the theme. The shell, the auth screens and
the loading state all use it; the name is set in the interface font beside the
mark, not as letter-spaced brand type. The web favicon is `favicon.svg`, so the
page shows the ink mark and switches to cream in dark mode (touch icon:
`logo/mark-256-ink-on-sand.png`). The desktop app icon (electron-builder `icon`)
is `logo/mark-1024-ink-on-sand.png`: a Windows icon cannot follow the system
theme, and a transparent ink mark disappears on a dark taskbar, so the desktop
uses the light-tab look of the favicon on a sand square.
