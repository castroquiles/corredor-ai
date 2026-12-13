# Corredor de IA de las Américas

Opportunity navigator for the AI Corridor of the Americas: funding, fellowships, competitions and training, each with its source, closing date and the reason it matches. Spanish first, with an English toggle.

## Run it

Requires Node 22 or newer.

```bash
npm ci
npm run dev        # http://localhost:3000
```

Production:

```bash
npm test
npm run build
npm start
```

Or with Docker: `docker compose up -d --build`

## Turn on the generative assistant (optional)

Copy `.env.example` to `.env.local` (for Docker, to `.env`), set `AI_PROVIDER` to `openai` or `ollama`, and fill in that provider's variables. Without them the assistant runs in guided mode and says so on screen.

## Layout

| Path | What it holds |
|---|---|
| `app/` | Screens and API routes |
| `components/` | Shared interface |
| `lib/catalog.ts` | The opportunity records |
| `lib/match.ts` | Matching and deadline rules |
| `lib/assistant.ts`, `lib/llm.ts` | Retrieval, grounding and model client |
| `docs/` | Assessment, architecture, roadmap |

## Editing the catalog

Add only what the source states. Record the source URL, whether it is official, and the date you checked it. Run `npm test` and `npm run check:catalog`.
