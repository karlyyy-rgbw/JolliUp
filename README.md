# JolliSmart

JolliSmart is a mobile-friendly classroom prototype for Jollibee Philippines. It demonstrates meal discovery, branch finding, and feedback review from the JolliSmart proposal.

## Run locally

```powershell
npm ci
npm run dev
```

Open [the local preview](http://127.0.0.1:5173/). Run `npm run build` to generate the static site in `dist/` and `npm run preview` to serve that build locally.

## Features

- **JolliMatch** filters by total budget, serving size, and known sample availability. It ranks by craving (40%), occasion (30%), budget room (20%), and serving fit (10%). Skipped criteria are left out and the remaining weights are normalized. The full demo menu is available without setting preferences.
- **JolliNear** ranks the sample Metro Manila directory by Haversine distance and sample meal availability. Verified fulfillment and reliability measurements are absent from this dataset, so those factors are omitted. You can use an area or share your device location for the current tab. Public GrabFood and foodpanda links let you verify service and order on the partner platform. [Jollibee help center](https://help.jollibee.com.ph/hc/en-ph/articles/12480264281999-Where-can-I-see-a-list-of-Jollibee-stores) · [Jollibee store directory](https://stores.jfc.com.ph/jollibee.php)
- **JolliVoice** uses phrase rules for English, Filipino, and Taglish sentiment and topics, including mixed feedback. The dashboard lets a human correct sentiment and topics, and explicitly change review status. It starts with five illustrative comments from the proposal. Comments, ratings, and review edits clear on reload.

Menu prices and service status are illustrative. Branch coordinates are approximate and the map uses [OpenStreetMap](https://www.openstreetmap.org/copyright). Feedback and device location stay in browser memory. The About dialog includes a reset for the current tab.

## Food artwork

The hero and menu photos were created with the built-in image generation tool and exported as WebP for the app.

### Hero photo

Saved as [public/assets/hero.webp](public/assets/hero.webp).

> Use case: ads-marketing.
> Create a wide 2:1 photorealistic food-campaign hero photograph for an independent Filipino fast-food concept website called JolliSmart. Full bleed seamless studio set, raspberry Jollibee-red backdrop and tabletop, deep smooth burgundy at the far left. On the RIGHT side, a generous pile of golden, craggy Filipino-style crispy fried chicken overflows a large retro cream-and-red paper takeaway bucket. Add a small red carton of golden fries and a little cup of gravy on the tabletop at bottom right. A warm key light brings out the crunchy crust and casts realistic shadows. Modern food editorial art direction, tightly controlled cherry red, cream and golden hues, inviting and celebratory. Keep all food and packaging within the rightmost 55 percent of the image and visible with breathing room above and at the right edge. The leftmost 45 percent is uninterrupted dark cherry red negative space for light website text. Keep the bucket and the fried chicken very prominent and occupy most of the frame height. Real appetizing commercial food photography at table height, crisp detail, natural portions, a little background film grain. Packaging has simple stripes or a single broad cream panel. No text, no lettering, no logos, no watermark, no people, no graphics.

### Menu photos

Saved as [public/assets/menu-atlas.webp](public/assets/menu-atlas.webp).

> Use case: product-mockup. Create one 2:1 image atlas for a Filipino fast-food demo menu. Exactly FOUR columns and TWO rows of equal square cells, precisely aligned as a photo contact sheet. Eight distinctly separate overhead product photos, each centered in its own exact square on the same warm ivory studio table #fff0d9. Keep every food item fully inside its cell, leaving 15 percent negative space at every edge. Top row, left to right: (1) one craggy golden fried chicken piece with a small molded scoop of white rice and a cup of gravy on a small cream plate; (2) a golden fried chicken piece beside Filipino red-sauce spaghetti with sliced hotdogs and grated pale cheese on a cream plate; (3) a cream plate of Filipino red-sauce spaghetti topped with sliced red hotdogs and grated cheese; (4) a single plain thin beef patty hamburger with light dressing inside a shiny soft golden bun. Bottom row, left to right: (5) a thin ground beef steak with brown mushroom gravy and a scoop of white rice on a cream plate; (6) a red-and-cream package overflowing with six pieces of crispy fried chicken; (7) an aluminum takeaway pan of sweet Filipino spaghetti, red sauce, hotdog slices and grated cheese; (8) two rectangular golden flaky hand pies, one split open showing bright peach mango filling. Commercial editorial food photography, naturally appetizing textures, soft angled lighting, consistent perspective and full-bleed warm ivory in each cell. Exactly eight cells in the stated order. No lines, no dividers, no grid gutters, no text, no logos, no watermark.
