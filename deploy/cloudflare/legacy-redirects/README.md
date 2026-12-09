# Legacy host redirects

The `sortie-gmac-io` Worker serves `sortie.gmac.io` and `www.sortey.app`. The `trip-gmac-io`
Worker serves `trip.gmac.io`. Both run `worker.js`, which redirects to the same path and query
on `https://sortey.app` (301 for GET/HEAD, 308 for other methods).

From this directory, install the pinned Cloudflare CLI in the parent deploy package and check both
Workers before publishing the reviewed revision.

```sh
npm --prefix .. ci --no-audit --no-fund
test -e node_modules || ln -s ../node_modules node_modules
export PATH="$PWD/../node_modules/.bin:$PATH"
node --test worker.test.js
cf deploy --mode sortie --dry-run --no-provision
cf deploy --mode trip --dry-run --no-provision
cf deploy --mode sortie --no-provision
cf deploy --mode trip --no-provision
```

The redirect Workers have no schedules. `sortey-app` runs the five-minute cron. To roll back,
restore the preceding version of the affected Worker in Cloudflare's deployment history.
