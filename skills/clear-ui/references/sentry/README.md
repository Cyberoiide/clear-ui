# Sentry mode

Read this first in Sentry mode: when it applies, how to set up Sentry's real components, and
what the colour override does. Then read the files listed at the end.

## When it applies

Use Sentry mode when the user asks for a UI "like Sentry", "Sentry style", "with Scraps", or for
Sentry's raised, tactile buttons. Use it too when the project already depends on `@sentry/scraps`.

A request for "a dashboard" or "an issue list" alone is not enough. Use default clear-ui for
those. Default clear-ui keeps its black-and-white look; nothing here changes it.

## What stays and what changes

- **The UX step stays.** Do Part 1 of `SKILL.md` as usual: understand the job, cut, show two or
  three wireframes, let the user pick. `../ux.md` still holds. `ux.md` in this folder adds
  Sentry's page patterns (scope bar, issue stream, side panel, widgets).
- **The UI step changes.** Build with Sentry's real Scraps components from npm:
  `@sentry/scraps` 0.9.0 and `@sentry/icons` 0.1.0. `rules.md` replaces `../ui.md` for the look,
  except "Numbers" (section 3), widget reflow (section 4), and Stat, Widget, Tabs and Tooltip
  (section 9), which still hold.
- **Never redraw a Scraps component** in your own CSS, and never copy Scraps or icon source into
  the project. If Scraps has no component for a part (the nav rail, a sparkline, an avatar),
  build it from Scraps layout parts and `var(--scraps-*)` variables. `starter.html` shows how.

## Setup

Pick one. Pin the versions: Scraps is 0.x and can rename props between releases. Every prop and
value in these files was checked against 0.9.0.

### 1. React app with npm

```sh
pnpm add @sentry/scraps@0.9.0 @sentry/icons@0.1.0 @emotion/react@^11.14.0 react@19 react-dom@19
```

The package also lists `@tanstack/react-form` 1, `@tanstack/react-query` 5 and `zod` 4 as required
peers (`@sentry/scraps/form` uses them). npm and pnpm 8+ add them for you; otherwise add them to
the command.

```tsx
import '@sentry/scraps/theme.css';   // fonts, --scraps-* variables, small reset
import './sentry-overrides.css';     // the override block below

import {ScrapsProvider} from '@sentry/scraps/provider';
import {Button} from '@sentry/scraps/button';

export function App() {
  return (
    <ScrapsProvider colorScheme="system">
      <Button variant="primary">Save as</Button>
    </ScrapsProvider>
  );
}
```

- There is no root export. Import every component from its subpath (`components.md` section 1).
- Wrap the app once in `ScrapsProvider`. It also hosts toasts, modals and drawers.
- With Tailwind, import `theme.css` before `tailwindcss`.

### 2. shadcn/ui project

```sh
pnpm dlx shadcn@latest add getsentry/sentry/scraps
pnpm dlx shadcn@latest add getsentry/sentry/scraps/theme-provider
pnpm dlx shadcn@latest add getsentry/sentry/scraps/button   # one item per component
```

Item names are kebab-case: `description-list`, `empty-state`.

- The `scraps` item installs `@sentry/scraps`, loads `theme.css` and points shadcn's colour
  variables at `--scraps-*`. Items land in `components/ui/scraps/` and re-export the npm
  components; they do not replace shadcn's own files.
- `theme-provider` wraps the app in `ScrapsProvider` and sets `data-color-scheme` and `.dark`.
- The registry follows Sentry's main branch. After install, pin `@sentry/scraps` to 0.9.0
  (`pnpm add -E @sentry/scraps@0.9.0`), or re-check the override block against the version you got.
- Add the override block as for npm.

### 3. Single HTML file (prototype, demo, design review)

Copy the whole `<head>` of `starter.html`: the `theme.css` link, the override block, the shell
styles and the import-map script. Then write the page as one ES module, as in `starter.html`.

- It loads React, Emotion, Scraps and the icons from esm.sh and jsDelivr: it needs a network.
- Add each Scraps subpath or icon you import to the `SCRAPS` or `ICONS` list in the import-map
  script. esm.sh needs `?external=react,react-dom,@emotion/react` on every URL, so that all
  packages share one React and one Emotion theme.
- Ship real products with setup 1 or 2, not from a CDN.

## The override block

It lives in `starter.html` as `<style id="sentry-overrides">`. In an npm project, copy its
contents to `sentry-overrides.css` and load it after `theme.css`. It does two things.

**1. A contrast floor.** Scraps fails a few of clear-ui's checks (4.5:1 for text, 3:1 for control
edges and the focus ring). The block fixes only those, each one step darker on Sentry's own ramp:

| Part | Variable | 0.9.0 | Fixed | Ratio before -> after |
|---|---|---|---|---|
| Field, checkbox, radio, switch edge, light | `--field-edge` on fields only | `#DADADC` | `#86858B` | 1.40 -> 3.66 |
| Same, dark | `--field-edge` | `#131215` | `#8C8397` | 1.33 -> 3.87 |
| White on the danger button | `--scraps-interactive-chonky-embossed-danger-background` | `#FF002B` | `#D50000` | 3.97 -> 5.48 |
| Success text on its soft fill, light | `--scraps-content-success` | `#008900` | `#007800` | 3.86 -> 4.80 |
| Danger text on its soft fill, light | `--scraps-content-danger` | `#D50000` | `#C10000` | 4.40 -> 5.15 |
| Promotion text on its soft fill, light | `--scraps-content-promotion` | `#C8007E` | `#B5006F` | 4.47 -> 5.25 |
| Focus ring, dark | `--scraps-focus-default` | `#7553FF` | `#8A82E8` | 2.96 -> 4.29 |

Cards, tables and dividers keep Sentry's light `#DADADC`: only form controls get the darker edge.
The overrides were checked on real 0.9.0 components in headless Chromium, in light, dark and
`system` on a dark OS. Dark ratios are on the `#2D2B30` page. Soft-fill ratios are over the
secondary background, the worst case.

**2. The live greys.** npm 0.9.0 ships an older, purple-tinted set of neutrals. The block sets the
greys live sentry.io uses today (`#2F2E33` text, `#69686E` muted, `#DADADC` borders; dark
`#2D2B30` page, `#232125` nav). That is 49 light and 54 dark variables, because Scraps repeats one
grey in many variables. Values come from Sentry's main branch at `5958e5a3`.

It also adds Sentry's reduced-motion rule, which the package does not ship. Rules for the block:

- It is unlayered and Scraps puts its variables in `@layer scraps.tokens`, so the block wins
  whatever the specificity. Load it after `theme.css` anyway.
- It copies Scraps' selectors, so `ThemeScope` subtrees and `colorScheme="system"` still work.
- `:root` also matches `<html data-color-scheme="dark">`. So every variable in the light block
  must also appear in both dark blocks, or the light value leaks into dark.
- Do not combine it with `dark="ash"` or `dark="midnight"`: it overwrites their greys.
- It cannot reach colours that 0.9.0 reads from JavaScript (`theme.colors`): the transparent
  button's hover and press, the muted `Tag` fill, `AlertLink`, the form error icon. These keep
  the older greys.
- **It is pinned to 0.9.0.** When you upgrade Scraps, diff the new `variables.css` against the
  block, drop the lines the new version already matches, and measure the contrast table again.

## Light and dark

- Set the scheme on `ScrapsProvider`: `colorScheme="light" | "dark" | "system"` (default
  `system`). It writes `data-color-scheme` on `<html>`; Scraps and the override block both follow it.
- For a toggle, keep the scheme in state and pass it to the provider (`starter.html` does this).
  Store the choice yourself if it should survive a reload.
- `ThemeScope` from `@sentry/scraps/theme` changes the scheme for one subtree.

## Licence

Scraps and the icons are FSL-1.1-Apache-2.0. The fonts (Rubik, Roboto Mono) are OFL.

- The user's project installs the packages from npm. This skill ships no Sentry code, and you
  never paste Scraps or icon source into the project.
- FSL allows any use except a Competing Use: a commercial product or service that substitutes for
  Scraps, or for a Sentry product built with it (error monitoring, tracing, replays and so on).
  Internal tools, client work, education and research are allowed. Each release also becomes
  Apache-2.0 two years after it ships.
- If the user's product could compete with Sentry, tell them before you build on Scraps.
- FSL gives no right to Sentry's name or logo. Do not put them in the user's product.
- Sentry's README says Scraps "is designed for Sentry and is not intended for use in other
  products". The licence still allows it. Use it only when the user wants Sentry's look, and say
  this once when you start.

## Read next

1. `components.md`: every 0.9.0 component and icon by job, with import paths and props.
2. `rules.md`: variants, sizes, colour, words, numbers, dark mode, checks before shipping.
3. `ux.md`: Sentry's page patterns.
4. `starter.html`: a working app shell (rail, nav, scope bar, issue table, side panel) on real
   Scraps components, with the override block and a light/dark toggle.
