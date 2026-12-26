# 22 Performance and Security

- Date: 2026-12-26

## Performance

- Studio library and reader are lazy routes.
- Studio project data is also imported by search, so the published collection is available to the palette.
- Production build placed `studio-projects-data` at 106.96 kB, gzip 29.48 kB.
- Main `index` chunk is 690.47 kB, gzip 205.64 kB.
- Progress writes stay local and small.

## Security

- Published instructions are public.
- Portfolio notes stay in localStorage.
- Repository and demo URLs reject non-http schemes.
- No learner code is executed by the app.
- Starter modules contain no secrets.
- Gateway and shortener projects teach allowlists and hashed keys.
- Draft projects stay out of the public reader.
- Admin operations were not added.
- Private learner work cannot be isolated across accounts because accounts are unwired.
