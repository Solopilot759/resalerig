"""Turns raw_listings.txt into src/data/listings.json. Identical offers are counted once."""
import json, pathlib
here = pathlib.Path(__file__).resolve().parent
rows, seen_offer, seen_url = [], set(), set()
for line in (here / "raw_listings.txt").read_text().splitlines():
    if not line or line.startswith("#"):
        continue
    model, cpu, gen, src, ram, storage, screen, gfx, price, path = line.split("|")
    offer = (model, cpu, gen, ram, storage, price)
    if offer in seen_offer or path in seen_url:
        continue
    seen_offer.add(offer); seen_url.add(path)
    rows.append({
        "model": model, "brand": model.split()[0], "processorBrand": "Intel", "processor": cpu,
        "generation": gen, "generationFrom": "title" if src == "t" else "model number",
        "ram": ram, "storage": storage, "screen": screen, "graphics": gfx,
        "price": int(price), "url": "https://www.jumia.com.ng/" + path,
    })
out = {"source": "Jumia Nigeria", "collected": "2026-11-27", "listings": rows}
(here.parent / "src/data/listings.json").write_text(json.dumps(out, indent=1) + "\n")
print(len(rows), "listings")
