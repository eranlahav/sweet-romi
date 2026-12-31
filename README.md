# sweet-romi

Tablet-first pastry studio PWA for Romi.

## Local development

```bash
pnpm install
pnpm dev
```

- Web app: http://localhost:5199
- API / voice relay: http://localhost:8787

Copy `.env.example` to `.env` if you want to override local defaults.

## Server configuration

| Variable | Required | Purpose |
|---|---|---|
| `PARENT_PIN` | Yes in production / Cloud Run | Parent PIN, 4–8 digits. The server refuses to start without it when `NODE_ENV=production` or Cloud Run `K_SERVICE` is set. Never bake this into the container image. |
| `DEV_PARENT_PIN` | No | Local alias for `PARENT_PIN`. If neither PIN variable is set during local development, the server keeps the historical fallback `1234` and logs a warning. |
| `CORS_ORIGINS` | When the PWA is on another origin | Comma-separated browser origins allowed to call the server. Local development defaults to `http://localhost:5199`, `http://127.0.0.1:5199`, `http://localhost:8787`, and `http://127.0.0.1:8787`. Production defaults to same-origin only. Wildcards are rejected. |
| `GEMINI_API_KEY` | For live Gemini (API key path) | Gemini Live API key. |
| `VERTEX_PROJECT` / `GOOGLE_CLOUD_PROJECT` | For Vertex AI Live | GCP project used for Vertex Gemini Live. |
| `VERTEX_LOCATION` | No | Vertex region. Defaults to `us-central1`. |
| `PORT` | No | Listen port. Defaults to `8787` locally and `8080` in the container. |

### Cloud Run

Set `PARENT_PIN` as a runtime secret or environment variable before deploying. Do not deploy with the local development PIN.

If the PWA is served by this same Cloud Run service, `CORS_ORIGINS` can stay unset: browsers on that origin are allowed, and other websites are not. If the PWA is hosted elsewhere (for example Firebase Hosting), set `CORS_ORIGINS` to that frontend origin.
