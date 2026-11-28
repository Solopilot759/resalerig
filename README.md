# ResaleRig

Used laptop resale price estimator in Nigerian Naira, with a multi-currency price converter.
React, Vite, plain CSS, Lucide icons, Recharts and localStorage. Frontend only.

## Run it

Needs Node.js 20.19 or newer (or 22.12 or newer).

    npm install
    npm run dev

Open the address Vite prints, normally http://localhost:5173.

Production build: `npm run build`, then `npm run preview`.

## Where to change things

| What | File |
| --- | --- |
| Naira pricing assumptions and formula weights | `src/config/pricing.js` |
| Exchange rates and their date | `src/config/currencies.js` |
| Form choices | `src/config/options.js` |
| Dashboard demo records | `src/config/demoData.js` |
| Market listings used for calibration | `data/raw_listings.txt`, then run `python3 data/build_dataset.py` |
| Share of asking price a private seller gets | `market.resaleShare` in `src/config/pricing.js` |
| Statistics calculations | `src/utils/stats.js` |

## Dataset statistics

The Market Data page calculates these from `src/data/listings.json` each time it loads, so they follow
the dataset when you change it: mean, median, sample standard deviation (n - 1), coefficient of
variation, minimum, quartiles (linear interpolation), interquartile range, maximum and mode, for all
listings and by processor and brand. It also reports the formula's median and mean absolute percentage
error, mean absolute error, root mean squared error, mean difference, and the share within 15% and 25%.
These errors are measured on the calibration listings, not on unseen prices.

## Folders

    src/components   reusable UI, layout, estimate and chart pieces
    src/pages        one file per screen
    src/hooks        React hooks over local storage and preferences
    src/utils        pricing engine, validation, storage, formatting
    src/styles       plain CSS
    art              scripts that render the laptop images (optional)

## Notes

- Prices are illustrative. They come from fixed rules, not machine learning.
- Depreciation for older laptops is calibrated against a snapshot of Jumia Nigeria asking prices
  (27 November 2026), mostly HP and Dell business models. Amazon disallows automated access and
  Temu's pages returned no prices, so neither is included. Other amounts remain assumptions.
- Exchange rates are fixed reference values, not a live feed. They can be edited in the app.
- All data stays in the visitor's browser. Estimates saved under the app's earlier name are carried over
  on first load (`src/utils/migrate.js`), when opened at the same address.
- The images are original 3D renders made with the Blender scripts in `art/`.
- If you deploy to a static host, send every route to `index.html` (a single-page app rewrite).
