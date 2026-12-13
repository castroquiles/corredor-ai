# Assessment (12 December 2026)

## Existing repositories (public, read on this date)

| Repository | Finding |
|---|---|
| `ai-corridor-of-the-americas` | Documentation only. No application code, so nothing is overwritten by this project. |
| `Glapagos-Backend` | Django backend with OpenAI and Ollama providers. Its README describes a free-tier demo with no persistent database. |
| `multimodal-ai-americas` | Early open research. AmeriNLI is the concrete piece. |
| `ciudadania-backend` | README and licence only. |
| `governance` | New repositories need admin approval and default to MIT. |

Action item: `Glapagos-Backend` has a `.env` file tracked in Git although `.gitignore` lists it. The values looked like local settings or placeholders from their names and lengths, but the owner should confirm, run `git rm --cached .env`, and rotate anything that was ever real.

## The need

Working hypothesis: Beneficiaries cannot easily tell which opportunities apply to them, in their language, before they close.

What supports it:
- While building the first catalog, several official pages omitted deadlines or eligible countries, several calls were closed, and some pages did not load.
- ECLAC and CENIA (ILIA 2026) estimate business AI adoption at 27.6% of large, 12.8% of medium and 6.8% of small companies, and report that specialized skills are still scarce.
  Source: https://www.cepal.org/en/pressreleases/ilia-2026-latin-america-and-caribbean-must-take-ownership-artificial-intelligence

What it does not prove: no Beneficiary has been interviewed. The ILIA figures show an adoption gap, not a discovery problem. Validate with 15 to 20 interviews across at least four countries before expanding scope.

## Claims to treat with care

The "12+ regions, 35 nations" figures are not independently published (the Corridor repository says so). This application does not repeat them.
