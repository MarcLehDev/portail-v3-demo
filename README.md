# portail-v3-demo

Public demo of the front of **PORTAIL-MLDEV v3**, a personal activity portal (mails, calendar, projects, balances).
It is the real React front, running **without any server**: every call to the API is answered in the browser by
[Mock Service Worker](https://mswjs.io/) with fictitious data.

**Live demo:** https://marclehdev.github.io/portail-v3-demo/

## What you can see

- Sign-in screen: the demo accepts only the credentials shown in its banner (password `demo`, code `123456`) and refuses anything else.
- Application frame: side menu, right panel, mobile drawer, notifications.
- Home screen: customisable grid of tiles (drag and drop, resize, hide, per display class), kept in the browser.
- Graphic charter: tokens and icons of the design system.
- Devices page: list of trusted devices, cutting one.

A banner at the bottom of every screen says it is a demo. **All data is invented**: people, mails, amounts and
devices do not exist (mail addresses end in `.invalid`, a domain reserved so that it can never belong to anyone).

## Stack

React 19, TypeScript (strict), Vite, React Router, TanStack Query and Table, React Hook Form with Zod, openapi-fetch
(client typed from an OpenAPI contract), MSW for the simulated API, Vitest and Testing Library.

## Run it locally

```bash
npm ci
npm run dev          # development server (needs a real API; use the demo build below instead)
npm run build:demo   # static demo build in dist-demo/
npm run preview:demo # serves it on http://localhost:4174/portail-v3-demo/
npm test             # unit and component tests
```

## How the demo works

- `src/demo/` holds everything specific to the demo: the handlers of the fake API, its data, the tiles of the home
  screen, the banner and the start-up code. It is loaded only when the build is made with `--mode demo`; the production
  build of the portal contains none of it.
- The service worker starts before the first render, so the front never knows that no server exists.
- The front is served under `/portail-v3-demo/` (GitHub Pages); the router and the assets use that base, and `404.html`
  is a copy of `index.html` so that reloading a deep address such as `/Charte` still opens the application.

## About this repository

This repository is an automatic export of the `front/` folder of a private project, published only after a scan for
secrets and for personal data. End-to-end tests that need the real back end, and two tests that read files outside
`front/`, are not part of the export. Do not edit it by hand: changes are overwritten by the next export.

Licence: MIT.
