# OutBound demo

`outbound-demo/` is a build of the OutBound app (BostonHacks 2026,
github.com/lariram/bostonhacks_teamvibes_v2) that runs entirely in the browser,
so it can live on GitHub Pages and be embedded in `outbound-case-study.html`.

How it works: the app's own backend (`backend/src/app.ts`) is bundled into the page.
`demo-entry.ts` answers the frontend's `/api/...` requests from it, using small
stand-ins for Express and Node (`shims/`). Each visitor's data is saved in their own
browser's localStorage. Live events and photos are off.

Rebuild after changing the app (needs Node 20+):

    outbound-demo/_build/build.sh            # clones the app at the commit pinned in build.sh
    outbound-demo/_build/build.sh ../my-app  # or use a local checkout

Folders starting with `_` aren't published by GitHub Pages, so this one stays private to the repo.
