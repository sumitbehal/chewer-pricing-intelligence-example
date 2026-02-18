# Chewer Pricing Intelligence Example

Normalize public pricing pages into **structured JSON**.

This example calls:

- `POST /chew` with `extract_packs=["pricing"]`

…and writes:

- `output/pricing.json`

## Prereqs

- Node.js 18+
- A Chewer deployment that supports `extract_packs` and demo keys (`POST /v1/demo_key`)

## Run

```bash
npm install
cp .env.example .env
# edit CHEWER_BASE_URL if needed

npm run run
```

If `CHEWER_API_KEY` is not set, the script requests a demo key from `CHEWER_BASE_URL/v1/demo_key`.

## Notes

- This is best-effort extraction (heuristics). Use it as a starting point.
- For heavy JS pricing pages, this example allows tier `hard` by default.
