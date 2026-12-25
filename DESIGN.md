# Design

How the starter looks, in one file. AI coding tools can read it to build new screens that match.

## Character

Calm and direct. One plum accent, generous space, large page titles. The plumb line, a thread with a brass weight, is the only ornament. It hangs on the landing page and the login pages, never inside the app. No shadows and no gradients.

## Color

Defined in `web/src/css/theme.css`, where they also fill Bootstrap's variables. The page follows the device's light or dark setting until the user chooses one on the account page.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `canvas` | `#ffffff` | `#1c1622` | Panels, the menu and inputs |
| `tint` | `#f3ebf4` | `#2b2233` | Page background inside the app |
| `line` | `#d9cadc` | `#4a3c55` | Lines between rows, empty part of a bar |
| `ink` | `#2a1830` | `#f2eaf4` | Text |
| `muted` | `#6b5672` | `#b9a7c1` | Secondary text, input borders |
| `brand` | `#7a2467` | `#e79bd3` | Main button, links, focus ring |
| `bad`, `good`, `wait` | | | Errors and late dates, finished, planned. Each has a `-soft` background |
| `deep`, `on-deep` | `#3b1033`, `#ffffff` | same | Landing page top and bottom, login side, figures |
| `petal`, `brass` | `#f3bfe4`, `#e0ab4a` | same | Accents on `deep` only |

Use the tokens (`var(--tint)`) or Bootstrap's classes (`text-body-secondary`, `text-danger`), never a raw color.

## Type

Schibsted Grotesk for everything. Page title: 36 pixels on a phone, 48 above that. Panel title: 20 pixels. Landing page headline: up to 96. Row title: `fs-5 fw-semibold`. Body: 16 pixels.

## Shape and layout

- Inside the app: menu on the left, content at most 64 rem wide. On a phone the menu opens from a button.
- Panels have 24 pixel corners and no border, buttons are fully round, inputs have 8 pixel corners.
- Never put a panel inside a panel.
- Buttons and inputs are at least 44 pixels high.
- Lists are rows with lines between them, not cards.

## Components

Bootstrap's own, with these classes and helpers:

| Name | Use |
| --- | --- |
| `btn-primary`, `btn-outline-secondary`, `btn-link` | Primary once per screen, then outline and link. `btn-light` only on `deep` |
| `ui.field`, `ui.fieldFrame`, `ui.formEnd` in `macros/ui.njk` | A label, the input and its hint or error, and the end of a form |
| `page-title`, `panels`, `panel`, `rows` | The top of a page, its grid, one part of it, and a list inside |
| `statusLabel`, `progress`, `avatar`, `dueDate` in `js/lib/parts.js` | Status, bar with numbers, initials, date |
| Bootstrap's `modal` | A form that opens over the page |
| `askFirst` in `js/lib/parts.js` | Asks in place before something is deleted |
| `layouts/enter.njk` | Pages without an account |

`handleForm()` in `web/src/js/lib/form.js` sends a form and puts the API's messages next to the fields.

## Words

- A button says what it does: "Add project", not "Submit".
- An error says what happened and what to do next.
- An empty list says how to add the first item.
- Ask before deleting, in place, without a popup.
