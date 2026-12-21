# Bingwa Mkononi web

The public dealership and staff portal use the shared Bingwa API. With the backend running locally on port 8080, run `npm ci` and `npm start`, then open [the portal](http://localhost:4200).

Run `npm run build` to produce the static site in `dist/bingwa-frontend/browser`. On the same HTTPS origin, proxy `/api/v1/**` to the Spring Boot backend. Run `npm test -- --watch=false` for the web smoke test.

See the [shared setup guide](/Users/mac/bingwa_mkononi_app/README.md) for staff setup and the customer workflow.

The storefront uses direct Instagram embeds for public photos and Reels. Staff can draft, publish, and unpublish shared media in **Showroom**, and attach a direct post or Reel link to a listing. Each embed links back to the original post. The main banner is illustrative.

## Code organization

- `src/app/core` holds the shared HTTP client and typed API contracts.
- `src/app/features/storefront` holds the public catalogue, showroom, and buying guide.
- `src/app/features/inventory` and `src/app/features/sales` hold the staff forms and tables.
- `src/app/app.ts` owns navigation and coordinates the signed-in workflows.
- `src/styles` holds the dealership theme shared across features.

The Angular dev server forwards `/api/**` using `proxy.conf.cjs`. To point it at a backend on another port, set `BINGWA_API_TARGET`. For example, `BINGWA_API_TARGET=http://127.0.0.1:8081 npm start -- --port 4201` starts the local preview.

The demo catalogue bundles resized JPEGs so the sample listings load from the storefront itself. The [Toyota RAV4 photo](https://commons.wikimedia.org/wiki/File:Toyota_RAV4_2018_(XA40)_CUV_Front.jpg) is by MTSRider18 and licensed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The [Nissan Note photo](https://commons.wikimedia.org/wiki/File:Nissan_NOTE_(E12)_front.JPG) is by Tokumeigakarinoaoshima and released under CC0.
