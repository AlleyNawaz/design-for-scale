# 16 Performance and Maintainability

- Date: 2026-12-26
- Build: `npm run build` passed in 4.30 s

## Bundle results

| Asset | Size |
| --- | --- |
| `case-library-view` | 5.46 kB, gzip 2.03 kB |
| `case-reader` | 18.49 kB, gzip 4.74 kB |
| main `index` | 688.59 kB, gzip 205.18 kB |

The library and reader are lazy. Search needs the compact published case index, so those 12 records are available to the eager search path.

Step 31 recorded main `index` at 531.78 kB, gzip 160.88 kB. The current tree also contains uncommitted Step 29 through Step 31 work, so the full increase cannot be assigned to Step 32 alone. The main chunk remains above the 500 kB warning threshold.

## Maintainability

- One content model and one validator.
- Cases split into incident, system, and hypothetical modules.
- Existing diagram, Practice, progress, glossary, path, and search systems reused.
- `npm run validate:cases` is in `package.json` and CI.
- Publication filtering is one function, `isPublicCase`.

## Source size

Authored case modules total about 184 kB of TypeScript source across the three content files. That cost is paid when the lazy reader loads, not as a separate eager catalog of full text.

## Limits

- Search still imports a large older satellite corpus.
- Draft case text is present in the client module graph even though public UI hides it.
- No runtime performance measurement was taken in a browser.
