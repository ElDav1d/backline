# Reading without signal

Venues are basements. What a person already opened on their phone can be read again there: the gig sheet, the day, the load list and the deal, saying from when it is.

## Who takes part

| Who | What they can read again |
|---|---|
| **Organizer** | The gig sheet, the day, the load list and their deals |
| **The rest of the bill** | The gig sheet, the day and the load list |
| **Supplier** | Their deal |

Nobody has to turn anything on. What counts is having opened that screen with signal, once, on that device.

## What it is made of

The device keeps two things apart, and a screen needs both:

| What | Who keeps it | For how long |
|---|---|---|
| The page and its files | A service worker, in the browser | 30 days from its last use |
| The data the screen showed | The data cache of the web, on the device | 30 days from when it was read |

The answers of the API are never kept by the service worker: the data live in one place only.

## What happens

```mermaid
sequenceDiagram
  actor P as Person
  participant D as Their device
  participant S as noroadie

  P->>D: Opens the gig sheet, with signal
  D->>S: Asks for the page and the data
  S-->>D: Both
  Note over D: Keeps them
  Note over P,S: Later, in the basement
  P->>D: Opens the gig sheet again
  D-xS: No answer
  D-->>P: What it kept, and from when it is
  Note over P,S: The signal comes back
  D->>S: Asks for the data again
  S-->>D: The new ones
  D-->>P: The gig sheet, up to date
```

With a signal that connects and does not answer, the device waits two seconds for each of the two requests of the page, and then shows what it kept.

## What the screen says

| Notice | When |
|---|---|
| "Actualizado hoy a las 12:40" (updated today at 12:40) | There is signal |
| "Sin conexión. Esto es lo que había…" (no connection, this is what there was) | There is none, and the screen was kept |
| It could not be loaded | There is none, and nothing was kept |

## The events

None. Reading leaves no trace, and no email leaves either.

## The rules worth knowing

- **Reading works without signal; changing something does not.** Whoever saves without signal is told that it failed, and has to try again. Not losing a half-written form when the signal drops or the page reloads is still to be built ([#79](https://github.com/ElDav1d/backline/issues/79)).
- **An address with a secret is never kept:** neither the sign-in link nor anything with a code or a token in it.
- **The list of gigs is not kept,** because what is kept does not say whose it is.
- **Any other page,** like the public one of a "wanted", does not say from when it is. Its copy lasts a day and is used only when there is no network.
- **A new version of the web does not erase what was kept,** unless the shape of the data changes.
- **On a shared browser, the deal kept can be read by the next person,** and no screen signs out yet. It is one of the things to solve before opening to the public ([#137](https://github.com/ElDav1d/backline/issues/137)).
- **Safari erases it sooner:** after 7 days without visiting the web, unless it is installed on the home screen.
- **It has not been tried on a real iPhone** ([#137](https://github.com/ElDav1d/backline/issues/137)). It has been measured in Chromium, and David tried on Safari for macOS that what was kept opens after a new version.

**Where it is in the code:** [`apps/web/src/shared/offline/`](../../apps/web/src/shared/offline/), [`apps/web/src/shared/data-cache/`](../../apps/web/src/shared/data-cache/) and [`docs/agents/offline.md`](../agents/offline.md), with what was measured.

---

Previous: [Getting in](5-getting-in.md) · Back to the start: [Preparing the gig](1-preparing-the-gig.md)
